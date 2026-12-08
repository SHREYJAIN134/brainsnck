# "Boli 27 crore... jeb me kitna?" — Hinglish explainer script.
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.35, [("Hathoda gira...", "हथौड़ा गिरा...", "Hathoda", "y"),
                  ("Pant 27 CRORE", "पंत सत्ताईस करोड़", "27 CRORE", "y"),
                  ("me sold!", "में सोल्ड!", "sold", "g")]),
    (1.10, 0.35, [("Par jeb me", "पर जेब में", "jeb", "y"),
                  ("aaya kitna?", "आया कितना?", "kitna", "r")]),
    (1.10, 0.30, [("Team pehle", "टीम पहले", "Team", "y"),
                  ("10 percent", "दस परसेंट", "10 percent", "r"),
                  ("kaatti hai.", "काटती है।", "kaatti", "y")]),
    (1.10, 0.30, [("Phir 30 percent tax,", "फिर तीस परसेंट टैक्स,", "30 percent", "r"),
                  ("upar se surcharge.", "ऊपर से सरचार्ज।", "surcharge", "y")]),
    (1.10, 0.35, [("Total lagbhag", "टोटल लगभग", "Total", "y"),
                  ("39 percent...", "उनतालीस परसेंट...", "39 percent", "r"),
                  ("10 crore", "दस करोड़", "10 crore", "r"),
                  ("SARKAR ko!", "सरकार को!", "SARKAR", "y")]),
    (1.10, 0.40, [("Jeb me", "जेब में", "Jeb", "y"),
                  ("saadhe 16 crore!", "साढ़े सोलह करोड़!", "16 crore", "g")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("raaz ke liye...", "राज़ के लिए...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
