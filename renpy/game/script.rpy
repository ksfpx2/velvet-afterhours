define m = Character("Mara Vale", color="#efb68e")
define n = Character(None)

image bg terrace = im.Scale("terrace.png", 1280, 720)
image bg lounge = im.Scale("lounge.png", 1280, 720)
image mara sprite = Transform("mara-sprite.png", xysize=(590, 646))
image mara lounge = Transform("mara-lounge.png", xysize=(590, 637))

transform mara_right:
    xalign 0.94
    yalign 1.0

transform mara_left:
    xalign 0.06
    yalign 1.0

transform mara_walk_right:
    xalign 0.06
    yalign 1.0
    parallel:
        linear 2.4 xalign 0.94
    parallel:
        block:
            ease 0.2 yoffset -7 xoffset 3
            ease 0.2 yoffset 0 xoffset 0
            repeat 6

transform mara_walk_left:
    xalign 0.94
    yalign 1.0
    parallel:
        linear 2.4 xalign 0.06
    parallel:
        block:
            ease 0.2 yoffset -7 xoffset -3
            ease 0.2 yoffset 0 xoffset 0
            repeat 6

default trust = 0

label start:
    scene bg terrace
    with fade
    n "11:47 PM. The rooftop of the Vesper Hotel."
    n "Below the terrace, the city glows like a secret someone forgot to keep."
    n "Mara Vale, the hotel's thirty-two-year-old owner, waits beside the brass railing."
    show mara sprite at mara_walk_right
    with dissolve
    pause 2.4
    show mara sprite at mara_right
    m "You came. I wasn't certain you would."
    menu:
        "I wanted to see you.":
            $ trust += 1
            m "Then I'm glad I left the light on."
        "You said it was important.":
            m "It is. Though perhaps not in the way you think."
    n "She turns a small silver key between her fingers."
    m "There's a room upstairs that hasn't been opened in years. I'd like you to come with me."
    menu:
        "Take her hand.":
            $ trust += 1
            n "You offer your hand. She takes it, warm and steady."
        "Ask what is inside.":
            m "A few old letters. And a story I've never told anyone."
    show mara sprite at mara_walk_left
    pause 2.4
    hide mara
    scene bg lounge
    show mara lounge at mara_right
    with dissolve
    n "The private lounge smells of cedar and rain."
    m "I used to think keeping this place meant keeping everyone at a distance."
    menu:
        "Stay with her a little longer.":
            if trust > 0:
                m "Then stay. Just for tonight, let the rest of the city wait."
                n "She leans closer. You meet her halfway, and share a quiet kiss."
            else:
                m "I'd like that. We can start with one honest conversation."
                n "You sit together as the city lights drift across the glass."
            n "End of Chapter 01 — The Invitation"
        "Give her some space.":
            m "Thank you for understanding."
            n "She places the key on the table. The story can wait until morning."
            n "End of Chapter 01 — The Quiet Exit"
    return

