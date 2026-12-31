# Office systems map with 3D office

One website with the look of the Vitals dashboard. The home page shows the systems, a summary and a small 3D office. It opens:

- **Systems list:** search, sort, edit, add and remove office computers, as a list or as cards.
- **3D office:** walk through the office and touch a desk to see the system there. Made with three.js.

## Data

The website shows the list in `systems.json`. Everyone with the link can read it.

Changes made on the website are kept in that browser only. To change the list for everyone: edit on the website, choose **Save data file**, replace `systems.json` with that file, then commit and push. **Use website list** removes the changes in a browser and loads `systems.json` again.

    {"name": "Office", "desks": {"D3": ["Printer", "Large printer"]},
     "systems": [{"no": 1, "who": "Name", "team": "Team", "st": "ok", "seat": "A4"}]}

`st` is one of `ok`, `watch`, `fault`, `idle`, `none`. `seat` is a desk in the 3D office, from A1 to E8.

Everything in this repository is public. Do not add passwords or license keys.

## Run it on your computer

    python -m http.server 8000

Then open http://localhost:8000. There is no build step. Sizes in the 3D office are estimated from photos.

`light.bin` holds the light in the 3D office, worked out once from the lamps, windows and light bounced from the walls and desks. If walls, desks or lamps move in `office3d.js`, this file must be made again.

## Changing the code

Browsers keep old files for some minutes. After changing `store.js` or `office3d.js`, change its `?v=` value in `index.html` too. For `light.bin` the value is in `office3d.js`.
