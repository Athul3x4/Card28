# 28 card game

The Kerala card game 28 as an installable web app. You and a computer partner play two computer opponents. Works offline after the first visit.

## Publish with GitHub Pages

1. Put these files at the top level of the repository, on the `main` branch.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.
4. After a minute the game is at `https://<username>.github.io/<repository>/`.

To install on a phone, open that address and choose **Add to Home screen** (iPhone: Share menu in Safari; Android: Chrome menu).

## Rules choices to check

These fill gaps in the rule summary the app was built from:

- The opening player must bid at least 14.
- Each player gets one call in each of the two bidding rounds.
- After a player asks to see the trump, they must play a trump if they have one.
- Bidder restrictions before the trump is shown follow the common rules of 28.
- A Thani is lost as soon as anyone else, partner included, wins a trick.
- Bids of 20 to 28 score +2, or +3 to the opponents.

GOD/COD and Maru challenges are not included yet.

## Run locally and test

    python3 -m http.server 8000      # then open http://localhost:8000
    node test/sim.mjs 3000 400       # plays thousands of hands and checks the rules hold
