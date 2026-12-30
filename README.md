<h1 align="center"><img src="mark.svg" width="36" height="36" alt=""> KerfPick</h1>

<p align="center">
  Plan cuts for plywood, boards, and trim. See how much to buy and what you’ll have left.
</p>

<p align="center">
  <strong><a href="https://suebwj.github.io/kerfpick/">Open the web planner</a></strong>
  &nbsp; · &nbsp;
  <strong><a href="https://github.com/SueBwj/kerfpick/releases/download/v1.9/KerfPick-Mac-1.9.dmg">Download for Mac (DMG)</a></strong>
  &nbsp; · &nbsp;
  <a href="https://github.com/SueBwj/kerfpick/releases/tag/v1.9">Release notes &amp; checksum</a>
</p>

[![KerfPick lays out ten parts on a single sheet. Two dividers are turned 90 degrees, leaving an 801 × 280 mm offcut at the lower right.](docs/sheet-layout.jpg)](https://suebwj.github.io/kerfpick/)

## Will one more shelf fit?

[Open the sample](https://suebwj.github.io/kerfpick/) and look at the striped area in the lower right. A shelf is **720 × 280 mm**. That offcut is **801 × 280 mm**. Even after the saw removes 3 mm, there's room for another shelf.

In **Sheets**, change **Qty** on the **Shelf** row from **4** to **5**, then **6**. The layout updates as you type.

| Shelves | Sheets | Cost | Used |
| ---: | ---: | ---: | ---: |
| 4 | 1 | $64 | 80.3% |
| 5 | 1 | $64 | 87.1% |
| 6 | 2 | $128 | 46.9% |

**Used** is the share of the purchased sheet area that ends up in finished parts.

The sample uses 2440 × 1220 mm sheets at $64 each, with 5 mm trimmed from each edge. Try **Cut steps** to highlight a cut on the diagram, or **Offcuts** to see what you can keep.

## Plan your own cuts

1. Choose **Sheets** for panels or **Linear** for boards, pipe, and trim. Enter your stock dimensions in millimeters. Leave the price blank if you only need a layout.
2. Set **Saw kerf** to the width your blade removes. For sheets, enter the trim allowance per edge.
3. Enter finished sizes and quantities. Keep **Rotate** off when the part's length must follow the grain. Turn it on to allow a quarter turn. The ↻ symbol marks parts the planner actually turned.
4. Check each diagram and choose **Print / Save PDF** before you close or reload the tab. The web planner calculates locally and clears edits on reload.

The web planner accepts one stock size, up to 20 part types, and 100 finished pieces per plan. It compares cutting layouts without guaranteeing the fewest possible sheets or boards. Check actual stock dimensions and grain before cutting.

## Web or Mac?

| | Web planner | KerfPick for Mac |
| --- | --- | --- |
| Best for | A quick estimate or a printed cut plan | Repeat jobs, supplier pricing, and inventory |
| Materials | Enter stock dimensions | Start from 16 sheet and 15 board presets or enter your own |
| Prices | Optional USD price per sheet or board | Compare supplier quotes and import prices from files or tag photos |
| Reuse | Inspect offcuts in the current plan | Save orders and use leftover stock on later jobs |
| Interface | English | English, 简体中文, 繁體中文, Deutsch, Français, Español, 日本語, Português (Brasil) |

### Install on Mac

[Download KerfPick 1.9](https://github.com/SueBwj/kerfpick/releases/download/v1.9/KerfPick-Mac-1.9.dmg), open the disk image, and drag **KerfPick** into **Applications**.

**Requires Apple silicon and macOS 14 or later.** This build is ad hoc signed and has not been notarized by Apple. macOS may block it from opening. You can use the [web planner](https://suebwj.github.io/kerfpick/) without installing anything.

<details>
<summary>Verify the Mac download</summary>

Save the [SHA-256 checksum file](https://github.com/SueBwj/kerfpick/releases/download/v1.9/KerfPick-Mac-1.9.dmg.sha256) alongside the DMG. Run this command in that folder.

```sh
shasum -a 256 -c KerfPick-Mac-1.9.dmg.sha256
```

The expected result is `KerfPick-Mac-1.9.dmg: OK`.

</details>

## Run the web planner locally

This repository contains the static web planner. The native Mac app is distributed separately through [Releases](https://github.com/SueBwj/kerfpick/releases).

Start a local server with Git and Python 3.

```sh
git clone https://github.com/SueBwj/kerfpick.git
cd kerfpick
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). No build step or package installation is required.

## Report a problem

[Open an issue](https://github.com/SueBwj/kerfpick/issues/new) with your browser or Mac version, stock size, kerf, trim, part sizes, quantities, and rotation settings. Include what you expected and what happened. Please remove customer names and private supplier details from screenshots.
