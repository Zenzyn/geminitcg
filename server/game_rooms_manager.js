const {
    create_game_entry,
    initialize_game,
    state_after_move,
    state_after_draw,
    state_after_end_turn,
    user_play,
    user_undo,
    delete_game_entry
} = require('../engine/game.js');

const room_server = new Map();

function create_room(creator_socket_id) {
    let room_id = String(Math.floor(Math.random() * 900000 + 100000));
    while (room_server.get(room_id)) room_id = String(Math.floor(Math.random() * 900000 + 100000));
    let room_to_create = {
        members: [creator_socket_id],
        player_one: {
            socket_id: "",
            decklist: [],
        },
        player_two: {
            socket_id: "",
            decklist: [],
        },
        game_active: false,
    }
    room_server.set(room_id, room_to_create);
    return { success: true, room_id}
}
function join_room(socket_id, room_id_input) {
    if (typeof room_id_input !== "string") return { success: false, error: "room code entered not a string" };
    if (room_id_input.length !== 6) return { success: false, error: "room code is not 6-long" };
    let joining_room = room_server.get(room_id_input);
    if (!joining_room) return { success: false, error: "no room found with such code" };
    if (joining_room.members.includes(socket_id)) return { success: false, error: "socket id already present in room" };
    joining_room.members.push(socket_id);
    return { success: true , room: joining_room };
}
function leave_room(socket_id, room) {
    let leaving_room = room_server.get(room);
    if (!leaving_room) return { success: false, error: "found no such room to leave" };    
    if (!leaving_room.members.includes(socket_id)) return { success: false, error: "no such socket id found in such room" };
    if (socket_id === leaving_room.player_one.socket_id || socket_id === leaving_room.player_two.socket_id) {
        let delete_status = delete_game_entry(room);
        if (!delete_status) return { success: false, error: delete_status.error };
        leaving_room.game_active = false;
    }
    leaving_room.members = leaving_room.members.filter(id_to_filter => id_to_filter !== socket_id);
    if (leaving_room.player_one.socket_id === socket_id) leaving_room.player_one = {
            socket_id: "",
            decklist: [],
        };
    if (leaving_room.player_two.socket_id === socket_id) leaving_room.player_two = {
            socket_id: "",
            decklist: [],
        };
    if (leaving_room.members.length === 0) room_server.delete(room);
    return { success: true };
}
function ready_up(socket_id, room, decklist_to_ready_up_with, player_side_to_ready_up_as) {
    let room_to_ready = room_server.get(room);
    if (!room_to_ready) return { success: false, error: "found no such room to ready" };
    if (!room_to_ready.members.includes(socket_id)) return { success: false, error: "no such socket id found in such room" };
    if (room_to_ready.game_active) return { success: false, error: "game already in progress" };
    switch (player_side_to_ready_up_as) {
        case "player_one": 
            if (room_to_ready.player_one.socket_id) return { success: false, error: "player one slot already filled" };
            room_to_ready.player_one.socket_id = socket_id;
            room_to_ready.player_one.decklist = decklist_to_ready_up_with;
            return { success: true };
        case "player_two":
            if (room_to_ready.player_two.socket_id) return { success: false, error: "player two slot already filled" };
            room_to_ready.player_two.socket_id = socket_id;
            room_to_ready.player_two.decklist = decklist_to_ready_up_with;
            return { success: true };
        default: return { success: false, error: "invalid player_side_to_ready_up_as param" };
    }
}
function start_game(socket_id, room) {
    let room_to_start = room_server.get(room);
    if (!room_to_start) return { success: false, error: "found no such room to start" };    
    if (!room_to_start.members.includes(socket_id)) return { success: false, error: "no such socket id found in such room" };
    if (socket_id !== room_to_start.members[0]) return { success: false, error: "socket id not room host" };
    if (!room_to_start.player_one.socket_id || !room_to_start.player_two.socket_id) return { success: false, error: "not yet two ready players"};
    if (room_to_start.game_active) return { success: false, error: "already a game active" };
    let entry_status = create_game_entry(room);
    if (!entry_status.success) return { success: false, error: entry_status.error };
    let game_status = initialize_game(room, room_to_start.player_one.decklist, room_to_start.player_two.decklist);
    if (!game_status.success) return { success: false, error: game_status.error };
    room_to_start.game_active = true;
    return { success: true }
}
function delete_room(room) {
    room_server.delete(room);
}
module.exports = {
    create_room,
    join_room,
    leave_room,
    ready_up,
    start_game,
    delete_room
}