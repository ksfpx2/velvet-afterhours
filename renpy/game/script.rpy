define m = Character("Mara Vale", color="#efb68e")
define n = Character(None)

image bg terrace = im.Scale("terrace.png", 1280, 720)
image bg lounge = im.Scale("lounge.png", 1280, 720)
image mara portrait = Composite(
    (590, 594),
    (0, 0), Solid("#ba8662", xysize=(590, 594)),
    (4, 4), Transform("mara-portrait.png", xysize=(582, 586))
)

transform mara_position:
    xalign 0.88
    yalign 0.03

default trust = 0

label start:
    scene bg terrace
    with fade
    n "11:47 PM. The rooftop of the Vesper Hotel."
    n "Below the terrace, the city glows like a secret someone forgot to keep."
    n "Mara Vale, the hotel's thirty-two-year-old owner, waits beside the brass railing."
    show mara portrait at mara_position
    with dissolve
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
    scene bg lounge
    show mara portrait at mara_position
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

