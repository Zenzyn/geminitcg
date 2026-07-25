const io = require('./index');
const {
    create_game_entry,
    initialize_game,
    state_after_move,
    state_after_draw,
    state_after_end_turn,
    user_play,
    user_undo
} = require('../engine/game.js')

const room_server = new Map();

function create_room(creator_socket_id) {
    let room_id = string(Math.floor(Math.random() * 900000 + 100000));
    while (room_server.get(room_id)) room_id = Math.floor(Math.random() * 900000 + 100000);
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
    let joining_room = room_server.get(room_id_input);
    if (typeof room_id_input !== "string") return { success: false, error: "room code entered not a string" };
    if (room_id_input.length !== 6) return { success: false, error: "room code is not 6-long" };
    if (!joining_room) return { success: false, error: "no room found with such code" };
    if (joining_room.members.includes(socket.id)) return { success: false, error: "socket id already present in room" };
    joining_room.members.push(socket_id);
    io.to(room_id_input).emit("room status", joining_room)
    return { success: true , room: joining_room };
}
function leave_room(socket_id, room) {
    let leaving_room = room_server.get(room);
    if (!leaving_room) return { success: false, error: "found no such room" };    
    if (!leaving_room.members.includes(socket_id)) return { success: false, error: "no such socket id found in such room" };
    leaving_room.members = leaving_room.members.filter(id_to_filter => id_to_filter === leaver_socket.id);
    if (leaving_room.player_one === socket_id) leaving_room.player_one = {
            socket_id: "",
            ready: false,
        };
    if (leaving_room.player_two === socket_id) leaving_room.player_two = {
            socket_id: "",
            ready: false,
        };
    return { success: true };
}
function ready_up(socket_id, room, decklist_to_ready_up_with, player_side_to_ready_up_as) {
    let room_to_ready = room_server.get(room);
    if (!room_to_ready.members.includes(socket_id)) return { success: false, error: "no such socket id found in such room" };
    switch (player_side_to_ready_up_as) {
        case "player_one": 
            if (!room_to_assign.player_one.socket_id) return { success: false, error: "player one slot already filled" };
            room_to_assign.player_one.socket_id = socket_id;
            room_to_assign.player_one.decklist = decklist_to_ready_up_with;
            return { success: true };
            break;
        case "player_two":
            if (!room_to_assign.player_two.socket_id) return { success: false, error: "player two slot already filled" };
            room_to_assign.player_two.socket_id = socket_id;
            room_to_assign.player_two.decklist = decklist_to_ready_up_with;
            return { success: true };
            break;
        default: return { success: false, error: "invalid player_side_to_ready_up_as param" };
    }
}
function start_game(socket_id, room) {
    let room_to_start = room_server.get(room);
    if (!room_to_start) return { success: false, error: "found no such room" };    
    if (!room_to_start.members.includes(socket_id)) return { success: false, error: "no such socket id found in such room" };
    if (socket_id !== room_to_start.members[0]) return { success: false, error: "no such socket id found in such room" };
    if (!create_game_entry(room).success) return { success: false, error: "failed to create game entry" }
    if (!initialize_game(room, room_to_start.player_one.decklist, room_to_start.player_two.decklist)) return { success: false, error: "failed to initialize game (but game entry was successfully created)" }
}
function perform_game_action(socket_id, room, action_obj) {
    let room_to_perform = room_server.get(room)
}