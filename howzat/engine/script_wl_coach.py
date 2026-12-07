# "Confirm berth pe WAITING wale... TTE kya karega?" — Hinglish explainer script (waiting-list ticket in a reserved coach: cancel, fine, deboard).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Berth tumhari", "बर्थ तुम्हारी", "Berth", "y"),
                  ("confirm...", "कन्फ़र्म...", "confirm", "g"),
                  ("baithe chaar", "बैठे चार", "chaar", "y"),
                  ("WAITING wale!", "वेटिंग वाले!", "WAITING", "r")]),
    (1.10, 0.30, [("Online WL ticket...", "ऑनलाइन डब्ल्यू एल टिकट...", "WL", "y"),
                  ("chart bante hi", "चार्ट बनते ही", "chart", "y"),
                  ("CANCEL.", "कैंसल.", "CANCEL", "r")]),
    (1.10, 0.30, [("Niyam hai:", "नियम है:", "Niyam", "y"),
                  ("waiting wale", "वेटिंग वाले", "waiting", "y"),
                  ("sirf GENERAL me.", "सिर्फ़ जनरल में.", "GENERAL", "g")]),
    (1.10, 0.30, [("TTE pakde...", "टी टी ई पकड़े...", "TTE", "y"),
                  ("AC me 440 FINE,", "ए सी में चार सौ चालीस फ़ाइन,", "440 FINE", "r"),
                  ("plus kiraya.", "प्लस किराया.", "kiraya", "r")]),
    (1.10, 0.40, [("Agle station pe...", "अगले स्टेशन पे...", "station", "y"),
                  ("utaar bhi", "उतार भी", "utaar", "r"),
                  ("sakta hai.", "सकता है.", "", "")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("railway raaz...", "रेलवे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
