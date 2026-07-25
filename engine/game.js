const empty_game = {
    turn_count: 1,
    playing: "player_one",
    player_one: {
        remaining_deck: [],
        bottom_deck: [],
        space_one: [],
        space_two: [],
        space_three: [],
        off_space: [],
        discard: [],
        health: 5,
        hand: [],
    },
    player_two: {
        remaining_deck: [],
        bottom_deck: [],
        space_one: [],
        space_two: [],
        space_three: [],
        off_space: [],
        discard: [],
        health: 5,
        hand: [],
    }
}

const valid_players = ["player_one", "player_two"];
const valid_places = ["remaining_deck", "bottom_deck", "space_one", "space_two", "space_three", "off_space", "discard", "hand"];

const empty_table = {
    player_one: "",
    player_two: "",
    game: {},
    this_history: [],
    past_history: []
}

const cards = require('./cards');

const server = new Map();

function create_game_entry(room_id) {
    if (typeof room_id !== "string") {
        return { success: false, error: "attempted to create a game with a room_id that is not a string"};
    }
    if (!server.has(room_id)) {
        server.set(room_id, structuredClone(empty_table));
        return { success: true };
    }
    else return { success: false, error: "attempted to create a game with a room_id that already exists"};
}

function initialize_game(game_name, player_one_list_to_instantiate, player_two_list_to_instantiate) {

    if (!server.has(game_name)) return { success: false, error: "attempted to initialize with a game_name not present on the server"};
    if (!Array.isArray(player_one_list_to_instantiate) || !player_one_list_to_instantiate.every(card_index_to_evaluate => cards[card_index_to_evaluate])) return { success: false, error: "player_one_list_to_instantiate is invalid"};
    if (!Array.isArray(player_two_list_to_instantiate) || !player_two_list_to_instantiate.every(card_index_to_evaluate => cards[card_index_to_evaluate])) return { success: false, error: "player_two_list_to_instantiate is invalid"};

    let table = server.get(game_name);

    table.game = structuredClone(empty_game);
    table.this_history = [];
    table.past_history = [];

    let instance_counter = 0;
    function instantiated_card(card_index_to_instantiate) {
        instance_counter++;
        return { ...structuredClone(cards[card_index_to_instantiate]), instance_id: instance_counter, card_index: card_index_to_instantiate, face_up: null, cards_joined: [], joined_to: {} }
    }

    if (player_one_list_to_instantiate.length !== 0) table.game.player_one.hand.push(instantiated_card(player_one_list_to_instantiate[0]));
    player_one_list_to_instantiate.slice(1).forEach((element) => {
            let card_instance = instantiated_card(element);
            table.game.player_one.remaining_deck.push(card_instance);
        }
    );
    if (player_two_list_to_instantiate.length !== 0) table.game.player_two.hand.push(instantiated_card(player_two_list_to_instantiate[0]));
    player_two_list_to_instantiate.slice(1).forEach((element) => {
            let card_instance = instantiated_card(element);
            table.game.player_two.remaining_deck.push(card_instance);
        }
    );
    
    while (table.game.player_one.hand.length <5 && table.game.player_one.remaining_deck.length >0) {
        table.game = state_after_draw(table.game, "player_one");
    }
    while (table.game.player_two.hand.length <5 && table.game.player_two.remaining_deck.length >0) {
        table.game = state_after_draw(table.game, "player_two");
    }

    return { success: true }
} // enforce both players agree on socket layer

function state_after_move(current_state, pointer_instance_id, origin_owner, origin, target_owner, destination) {
    if (!valid_players.includes(origin_owner)) return null;
    if (!valid_players.includes(target_owner)) return null;
    if (!valid_places.includes(origin)) return null;
    if (!valid_places.includes(destination)) return null;

    let new_state = structuredClone(current_state);

    let pointer_index = new_state[origin_owner][origin].findIndex(instance => instance.instance_id === pointer_instance_id)
    let pointer = new_state[origin_owner][origin][pointer_index];
    if (!pointer) return null;
    new_state[origin_owner][origin].splice(pointer_index, 1);
    new_state[target_owner][destination].push(pointer);

    return new_state;
}

function state_after_draw(current_state, drawing_player) {
    if (!valid_players.includes(drawing_player)) return null;
    let new_state = structuredClone(current_state);

    if (new_state[drawing_player].remaining_deck.length !== 0) {
        let random_drawing_index = Math.floor(Math.random() * new_state[drawing_player].remaining_deck.length);
        let card_to_draw = new_state[drawing_player].remaining_deck.splice(random_drawing_index, 1)[0];
        new_state[drawing_player].hand.push(card_to_draw);
    } // drawing on an empty deck successfully does nothing

    return new_state;
}

function state_after_end_turn(current_state, declaring_player, damage_declared) {
    if (!Number.isInteger(damage_declared)) return null;
    if (!valid_players.includes(declaring_player)) return null;

    let new_state = structuredClone(current_state);

    new_state[declaring_player].health += damage_declared; // lifesteal
    let other_player = valid_players.find((player) => player !== declaring_player);
    new_state[other_player].health -= damage_declared;
    new_state.turn_count++;
    new_state.playing = other_player;

    return new_state;
}

function user_play(game_name, action) {
    if (!server.has(game_name)) return { success: false, error: "attempted to play at a non-existent game"};
    let table = server.get(game_name)
    switch (action.type) {
        case "move": {
            let state_to_apply = state_after_move(table.game, action.pointer_instance_id, action.origin_owner, action.origin, action.target_owner, action.destination);
            if (!state_to_apply) return { success: false, error: "attempted to apply a null to current game (action.type === \"move\" with invalid params)"};
            table.this_history.push(structuredClone(table.game));
            table.game = state_to_apply;
            break
        }
        case "draw": {
            let state_to_apply = state_after_draw(table.game, action.drawing_player);
            if (!state_to_apply) return { success: false, error: "attempted to apply a null to current game (action.type === \"draw\" with invalid params)"};
            table.this_history.push(structuredClone(table.game));
            table.game = state_to_apply;
            break
        }
        case "end": {
            let state_to_apply = state_after_end_turn(table.game, action.declaring_player, action.damage_declared);
            if (!state_to_apply) return { success: false, error: "attempted to apply a null to current game (action.type === \"end\" with invalid params)"};
            table.this_history.push(structuredClone(table.game));
            table.game = state_to_apply;
            table.past_history = [...table.this_history];
            table.this_history = [];
            break
        }
        default: return { success: false, error: "invalid action.type"}
    }
    if (table.this_history.length > 20) {
        table.past_history = []; // clear last turn so you don't accidentally skip major progress
        table.this_history.shift();
    }
    return { success: true }
} // enforce correct player on socket layer

function user_undo(game_name) {
    if (!server.has(game_name)) return { success: false, error: "attempted to undo to a non-existent game"};
    let table = server.get(game_name)
    if (table.this_history.length === 0) {
        if (table.past_history.length === 0) {
            return { success: false, error: "completely no history to undo"};
        }
        table.this_history = [...table.past_history];
        table.past_history = [];
    }
    table.game = table.this_history.pop();
    return { success: true };
} // enforce correct player on socket layer

function delete_game_entry(game_name) {
    if (!server.has(game_name)) return { success: false, error: "attempted to delete a non-existent game"};
    server.delete(game_name);
}

module.exports = {
    create_game_entry,
    initialize_game,
    state_after_move,
    state_after_draw,
    state_after_end_turn,
    user_play,
    user_undo,
    delete_game_entry
};