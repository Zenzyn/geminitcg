const cards = {
    
        uh01: {type: "habitat", back_name: "Haunted Cemetery", back_desc: "At the start of your turn, join a card from your deck to this face-down. 3 Mana, Activate.", front_name: "Soul Reimbuement", front_desc: "Reveal cards joined. Repeatable: Manifest a joined Undead. Ongoing until: End of turn."},
        dh01: {type: "habitat", back_name: "Draconic Skies", back_desc: "Repeatable: Manifest a Dragon; it is not on any space. If a Dragon has 3 cards joined to it, manifest it and Activate.", front_name: "Draconic Wrath", front_desc: "Events joined to Dragons can be played. Ongoing until: There are no Dragons."},
   
        u01: {type: "creature", name: "Zombie", mana: 1, force: 1, resistance: 1, tag: "Undead", desc: "Death: Join any card, face-down."},
        u02: {type: "creature", name: "Necromancer", mana: 1, force: 1, resistance: 0, tag: "Undead", desc: "Once: Manifest one of your face-down cards joined to any card."},
        u03: {type: "creature", name: "Corpse Cavalier", mana: 1, force: 2, resistance: 0, tag: "Undead", desc: "Death: Manifest this, this effect becomes \"Cannot attack.\"."},
        u04: {type: "creature", name: "Pallbearer", mana: 1, force: 2, resistance: 1, tag: "Undead", desc: "Manifest: Join face-down an Undead to this. Death: Manifest all cards that were joined."},
        u05: {type: "creature", name: "Lich", mana: 2, force: 0, resistance: 2, tag: "Undead", desc: "After your card is manifested from outside of hand, draw."},
        u06: {type: "creature", name: "Witch", mana: 2, force: 1, resistance: 2, tag: "Undead", desc: "Once: Draw cards equal to the amount of all of your face-down cards joined to any card."},
        u07: {type: "creature", name: "The Horde", mana: 3, force: null, resistance: null, tag: "Undead", desc: "Manifest: Join any amount of drawn Undead to this. This card's values are the amount of cards joined. After surviving a creature's attack, discard Undead joined equal to its Force."},
        u08: {type: "creature", name: "Abomination", mana: null, force: 2, resistance: 2, tag: "Undead", desc: "Innate: After your card is manifested from outside of hand, you can manifest this."},
    
        u101: {type: "creature", name: "Nuisance", mana: null, force: 1, resistance: 0, tag: "Undead", desc: "Innate: After a Death effect happens, you can manifest this."},
        u102: {type: "creature", name: "Mage", mana: 1, force: 1, resistance: 1, tag: "Undead", desc: "Once: Force any creature's one-time effect to happen."},
        u001: {type: "creature", name: "Pile of Dead", mana: 2, force: 0, resistance: 3, tag: "Undead", desc: "Repeatable: Join any amount of discarded Undead to this."},
        u002: {type: "creature", name: "Rotten Hound", mana: 1, force: 2, resistance: 0, tag: "Undead", desc: "Manifest: If this was manifested from outside of your hand, attack."},

        d01: {type: "spell", name: "Dragon's Breath", mana: 1, desc: "Kill any creature. This can be joined to a Dragon."},
        d02: {type: "spell", name: "Dragon's Roar", mana: 1, desc: "Your opponent's creatures don't attack next turn. This can be joined to a Dragon."},
        d03: {type: "spell", name: "Dragon's Magic", mana: 1, desc: "Draw cards equal to a Dragon's Mana. This can be joined to a Dragon."},
        d04: {type: "spell", name: "Dragon's Claws", mana: 1, desc: "A Dragon attacks up to two cards. This can be joined to a Dragon."},
        d05: {type: "creature", name: "Dragon of Flame", mana: 3, force: 4, resistance: 1, tag: "Dragon", desc: "After this kills a creature, their summoner discards a card if possible. After attacking, this attacks every creature. When your turn ends, place this on the bottom of your deck and you can manifest a Dragon from your hand."},
        d06: {type: "creature", name: "Dragon of Frost", mana: 3, force: 3, resistance: 3, tag: "Dragon", desc: "Your opponent cannot play cards on or move cards to the opposing space. After attacking, this attacks every creature. When your turn ends, place this on the bottom of your deck and you can manifest a Dragon from your hand."},
        d07: {type: "creature", name: "Dragon of Earth", mana: 3, force: 2, resistance: 4, tag: "Dragon", desc: "Repeatable: Destroy any gem. After attacking, this attacks every creature. When your turn ends, place this on the bottom of your deck and you can manifest a Dragon from your hand."},
        d08: {type: "creature", name: "Dragon of Storm", mana: 3, force: 3, resistance: 2, tag: "Dragon", desc: "You can move your opponent's gems and creatures of 1 Mana or less between all spaces. After attacking, this attacks every creature. When your turn ends, place this on the bottom of your deck and you can manifest a Dragon from your hand."}
};
module.exports = cards;