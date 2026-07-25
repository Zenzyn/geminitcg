const io = require('./index');

const room_server = new Map();

function create_room(creator_socket) {
    let room_id = string(Math.floor(Math.random() * 900000 + 100000));
    while (room_server.get(room_id)) room_id = Math.floor(Math.random() * 900000 + 100000);
    let room_to_create = {
        members: [creator_socket.id],
        player_one: "",
        player_two: "",
        game_can_start: false,
    }
    room_server.set(room_id, room_to_create);
    creator_socket.join(room_id);
    return { success: true, room_id}
}
function join_room(joiner_socket, room_id_input) {
    let joining_room = room_server.get(room_id_input);
    if (typeof room_id_input !== "string") return { success: false, error: "room code entered not a string" }
    if (room_id_input.length !== 6) return { success: false, error: "room code is not 6-long" }
    if (!joining_room) return { success: false, error: "no room found with such code" }
    if (joining_room.members.includes(joiner_socket.id)) return { success: false, error: "socket id already present in room" }
    joiner_socket.join(room_id_input);
    joining_room.members.push(joiner_socket.id);
    if (joining_room.members.length === 2) joining_room.game_can_start = true;
    io.to(room_id_input).emit("room status", joining_room)
    return { success: true }
}
