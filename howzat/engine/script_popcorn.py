# "Ticket 300 ki... popcorn 400 ka?!" — Hinglish explainer script (multiplex: the ticket is shared, the popcorn is not).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Film dekhne gaye...", "फ़िल्म देखने गए...", "Film", "y"),
                  ("ticket 300 ki,", "टिकट तीन सौ की,", "300", "y"),
                  ("popcorn 400 ka?!", "पॉपकॉर्न चार सौ का?", "400", "r")]),
    (1.10, 0.30, [("Ticket ka", "टिकट का", "Ticket", "y"),
                  ("lagbhag aadha...", "लगभग आधा...", "aadha", "y"),
                  ("film walon ka!", "फ़िल्म वालों का!", "film", "y")]),
    (1.10, 0.30, [("Par popcorn?", "पर पॉपकॉर्न?", "popcorn", "y"),
                  ("Uska paisa", "उसका पैसा", "paisa", "y"),
                  ("theatre ka!", "थिएटर का!", "theatre", "r")]),
    (1.10, 0.30, [("100 ke popcorn pe...", "सौ के पॉपकॉर्न पे...", "100", "y"),
                  ("lagbhag 75", "लगभग पचहत्तर", "75", "r"),
                  ("ki kamai!", "की कमाई!", "kamai", "g")]),
    (1.10, 0.40, [("Matlab film", "मतलब फ़िल्म", "film", "y"),
                  ("BULATI hai...", "बुलाती है...", "BULATI", "y"),
                  ("popcorn KAMATA hai!", "पॉपकॉर्न कमाता है!", "KAMATA", "r")]),
    (1.10, 0.00, [("Business ke", "बिज़नेस के", "Business", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
