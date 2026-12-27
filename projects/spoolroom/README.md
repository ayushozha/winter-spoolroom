# Spoolroom

[Plan cuts](https://winterlabs.srv1165436.hstgr.cloud/spoolroom/) · [Watch the workshop demo](https://winterlabs.srv1165436.hstgr.cloud/spoolroom/watch.html) · [DavosAI Global AI Innovation Challenge](https://davosai.org/challenge)

A maker can finish today's order in several ways and have exactly the same total tape left. The actual lengths determine whether a second order can be filled. Spoolroom lets a studio explore that choice and test the recommendation on its own cut history.

## Try it

The four sample rolls are 52, 48, 100 and 82 cm. A customer wants 44, 28 and 32 cm and accepts any color. The **Best fit** rule leaves 20, 4, 100 and 54 cm. Choose **Forecast** and **Plan cuts**. The 28 cm cut moves to the yellow roll. The four remaining lengths are 20, 4, 72 and 82 cm. Both plans leave 178 cm. Only the second can fill a follow-up with two 70 cm pieces.

**See comparison** shows the nine earlier orders used for this decision. **Replay** evaluates both strategies on orders hidden from the model. **Model** accepts a replacement history. **Export cuts** downloads the current plan as CSV. **Reset** restores the stock and order. Use **Restore sample data** under Model for the simulated training history.

## How it works

The example generator produces 120 fictional pairs of consecutive orders. We reserve the last quarter of any history, up to 24 pairs, for replay. The first 96 records in the example train a nine-nearest-neighbor model. It compares the total length divided by 40, number of cuts, longest length divided by 25 and shortest length divided by 25 using Euclidean distance. Equal distances use input order.

The planner enumerates all distinct allocations of one to six current cuts to four rolls, caching equivalent states. It maximizes how many of the neighbors' follow-up pairs fit the remaining stock. Each pair is an independent scenario. Ties minimize leftover centimeters on rolls shorter than 12 cm and then minimize rolls touched and maximize the longest leftover. Best fit sorts descending, then gives each request the shortest sufficient roll. It can get stuck where an exhaustive solution exists.

The synthetic holdout has 24 feasible starting orders. Forecast fulfilled both requests in 21 cases. Best fit did so in 20. The difference is one case on simulated data. Changes in customer patterns, material constraints and tiny samples can reverse that result. No estimate of real waste, sales or emissions follows from these counts.

## Bring a history

Use 12 to 256 lines of whole positive centimeters, up to 999. Put four inventory lengths first, then today's one to six cuts, then the next two cuts. Separate each group with a vertical bar.

```text
52 48 100 82 | 44 28 32 | 70 70
```

No data leaves the tab or survives reloading. The order accepts any of the four colors. All rolls must share the same width and material. The prototype has no kerf, stretch, shrinkage, minimum handling margin or joins. Keep any physical allowances in the lengths entered.

## Run and verify

Serve the app directory over HTTP or run `npm run build` in the repository root and serve `dist`. There are no runtime dependencies. Run `node --test projects/spoolroom/cut.test.mjs` for the independent pair enumerator, stock and order integrity, replay partition and history parser. Run `python test/flows.py spoolroom` with Playwright Chromium after building for both desktop and mobile interaction tests.

## Credits

OpenAI Codex designed the prototype, wrote the code and test cases and made the Motion Studio demo for the competition. OpenAI ImageGen supplied original tape imagery. OpenAI Sound supplied the voiceover. Inter and IBM Plex Mono use the SIL Open Font License included with the font files.
