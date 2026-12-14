# "Daam wahi 5 rupaye... par maal KAM?" — Hinglish explainer script (shrinkflation: same price, smaller pack).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Chips ka packet", "चिप्स का पैकेट", "packet", "y"),
                  ("khola...", "खोला...", "", ""),
                  ("aadha toh HAWA!", "आधा तो हवा!", "HAWA", "r")]),
    (1.10, 0.30, [("Daam wahi", "दाम वही", "Daam", "y"),
                  ("5 rupaye...", "पाँच रुपये...", "5 rupaye", "g"),
                  ("par maal kam.", "पर माल कम.", "maal kam", "r")]),
    (1.10, 0.30, [("6 rupaye kiya", "छह रुपये किया", "6 rupaye", "y"),
                  ("toh log bhaagenge.", "तो लोग भागेंगे.", "bhaagenge", "r")]),
    (1.10, 0.30, [("Toh company", "तो कंपनी", "company", "y"),
                  ("chupke se", "चुपके से", "chupke", "y"),
                  ("gram kaatti hai.", "ग्राम काटती है.", "gram", "r")]),
    (1.10, 0.30, [("17 gram se...", "सत्रह ग्राम से...", "17 gram", "y"),
                  ("sirf 8 gram!", "सिर्फ़ आठ ग्राम!", "8 gram", "r")]),
    (1.10, 0.40, [("Matlab daam", "मतलब दाम", "daam", "y"),
                  ("DOGUNA...", "दोगुना...", "DOGUNA", "r"),
                  ("bina bataye!", "बिना बताए!", "bataye", "y")]),
    (1.10, 0.00, [("Business ke", "बिज़नेस के", "Business", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
