# Office systems map with 3D office

One website with two parts:

- **Systems list:** search, sort, edit, add and remove office computers, as a list or as cards.
- **3D office:** walk through the office and touch a desk to see the system there. Made with three.js.

## Data

This repository has no office data. Open your own data file from the menu with **Open data file**. The list is kept in that browser only and is not sent to a server. Use **Save data file** to keep a copy or move the list to another computer.

    {"name": "Office", "desks": {"D3": ["Printer", "Large printer"]},
     "systems": [{"no": 1, "who": "Name", "team": "Team", "st": "ok", "seat": "A4"}]}

`st` is one of `ok`, `watch`, `fault`, `idle`, `none`. `seat` is a desk in the 3D office, from A1 to E8.

Do not commit a real data file.

## Run it on your computer

    python -m http.server 8000

Then open http://localhost:8000. There is no build step. Sizes in the 3D office are estimated from photos.
