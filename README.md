# Star Adventure

A free space game for kids ages 4 to 7. Fly a rocket, dodge asteroids, tickle silly aliens, and practice counting, adding, taking away, letters and reading along the way.

![Star Adventure on a phone: a planet, flying into the letter B, and working out how many coins are left](docs/screenshot.png)

**Play it:** open [staradventure.rutledgelogic.com](https://staradventure.rutledgelogic.com). It works on phones, tablets and computers, with touch, a keyboard or a game controller.

## What kids do

- Make an astronaut and pick a pink or blue rocket.
- Fly to 40 planets and collect diamonds and moon rocks. Nobody loses: if the shield runs out, one question fixes the ship.
- Sell gems by adding them up, then buy rocket parts, paint and pets by counting out coins and working out what is left.
- Sound out words, find letters and numbers, and connect the stars in order.
- Bring home crew friends from the planets they finish.

Everything is read aloud, wrong answers get help, and questions get harder or easier to fit the child.

## Private by design

- No accounts, sign-in, ads, analytics or cookies.
- A child's nickname and progress are saved in the browser on their own device. There is no server to send them to.
- Security headers make the browser block connections to any other website, and `npm test` fails if the code mentions one.
- The microphone is off until a grown-up turns it on. The browser may send the sound to its maker to turn it into words, so the game says so first.

More in [privacy.html](public/privacy.html).

## Put it on your device

| Device | How |
| --- | --- |
| Android, Chromebook, Windows or Mac | Open the site, press **Grown-ups**, then **Install the game**. |
| iPhone or iPad | Open the site in Safari, tap **Share**, then **Add to Home Screen**. Do this before playing, because the home screen copy keeps its own saves. |
| Any computer, no internet | Download `star-adventure.zip` from the [latest release](https://github.com/DEV-Rutledge/star-adventure/releases/latest), unzip it, and open `index.html`. |

To move a game to another device, use **Grown-ups > Make a save code**.

## Work on it

There is no build step and there are no packages to install.

```bash
npm start   # http://localhost:4173, with the live site's security headers
npm test    # checks the scripts, the offline file list and the no-outside-connections rule
```

Planets, words, prices and learning levels are all in `public/js/data.js`.
To ship a new version, raise the number in `package.json` and in `public/sw.js`, then merge to `main`.

The font is [Comic Relief](https://github.com/loudifier/Comic-Relief), under the SIL Open Font License (`public/fonts/OFL.txt`).

---

Built by Ryan at [Rutledge Logic](https://rutledgelogic.com). MIT licensed.
