# How Cold Items Compete in Generative Recommendation

[**Interactive report**](https://charliechen0829.github.io/AdaptationColdItemGR/) · [**中文展示页**](https://charliechen0829.github.io/AdaptationColdItemGR/?lang=zh) · [**Anonymous paper (PDF)**](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf) · [**Results sheet**](assets/results.pdf)

When a cold video moves up the list, did its score improve, or did it face fewer rivals? We track each target through four decoding steps, change its competitors while keeping scores fixed, and exchange recommendation lists across users. The illustrated example follows Figure 1. The results come from KuaiRec, Amazon Beauty and Amazon Video Games.

## Paper index

[Open the anonymous manuscript on GitHub](assets/anonymous.pdf) or jump to a page below. The page numbers also work as a reading guide in PDF viewers that open at the beginning.

| PDF page | In the paper | Interactive report |
| --- | --- | --- |
| [1](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=1) | [Abstract and research questions](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=1) | [Main findings](https://charliechen0829.github.io/AdaptationColdItemGR/#results) |
| [2](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=2) | [Retrieval pipeline and evaluation protocol](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=2) | [Semantic IDs and cold items](https://charliechen0829.github.io/AdaptationColdItemGR/#sid) |
| [3](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=3) | [Full-catalog retrieval and prefix survival](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=3) | [Four decoding steps](https://charliechen0829.github.io/AdaptationColdItemGR/#story) |
| [4](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=4) | [Recall, NDCG and final-step competition](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=4) | [Ranking at fixed scores](https://charliechen0829.github.io/AdaptationColdItemGR/#ranklab) |
| [5](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=5) | [Matching candidate counts and varying beam width](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=5) | [Candidate competition](https://charliechen0829.github.io/AdaptationColdItemGR/#competition) |
| [6](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=6) | [Beam search results and list reassignment](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=6) | [Beam width](https://charliechen0829.github.io/AdaptationColdItemGR/#width) · [Personalization](https://charliechen0829.github.io/AdaptationColdItemGR/#people) |
| [7](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=7) | [Item coverage and conclusions](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=7) | [Cold slots and coverage](https://charliechen0829.github.io/AdaptationColdItemGR/#coverage) |
| [8](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=8) | [First interactions, training and scoring](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=8) | [Evaluation details](https://charliechen0829.github.io/AdaptationColdItemGR/#research) |
| [9](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=9) | [Additional controls](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=9) | [Paper and data](https://charliechen0829.github.io/AdaptationColdItemGR/#research) |
| [10](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=10) | [References](https://charliechen0829.github.io/AdaptationColdItemGR/assets/anonymous.pdf#page=10) | — |

## Reading the results

- **Candidate competition.** With FET at width 50 on all 171,269 KuaiRec cold requests, joint retrieval gives 417 hits at 20. Restricting the last step to cold videos gives 3,095. Matching the candidate count by random sampling gives 2,828.44 expected hits. The matched share is (2,828.44 − 417) / (3,095 − 417) = 90.0%.
- **Search.** Both generators are evaluated on a paired subset of 3,321 cold requests from 256 user-days. For FET at the same settings, the matched share is 80.8% on this subset. Exact ranking is available only for FET.
- **User matching.** The distributions show 200 recorded cycles of list reassignment with cold eligibility at all depths. Expected totals use analytical probabilities. Intervals measure variation under crossed reweighting of users and items.

## Local preview

Open `index.html` or run `python3 -m http.server 8181 --bind 127.0.0.1` in this folder. English is the default. Append `?lang=zh` for Chinese. The report runs without external dependencies, trackers or model requests.

## Files

- [Results sheet (PDF)](assets/results.pdf) contains three figures and one table from the study.
- [Competition data (CSV)](data/competition.csv) contains the full window, cold candidate count strata, equal demand control and paired search results. The matched share is a ratio. The two count strata partition the full window.
- [Chart data](data/results.js) is the offline data source. The JSON download on the page serializes this same object. Confidence intervals use percentage points. Slot metrics labelled `ndcg_pct` use percentages.
- `scripts/export.py` extracts the displayed aggregates from the study's evidence archive. To refresh the files from a local archive, run `python3 scripts/export.py /path/to/evidence.zip`. Viewing the project requires only the checked-in files.

The data files contain only aggregate statistics. No user histories, checkpoints or manuscript submission metadata are required. Locally bundled Inter and Manrope are distributed under the SIL Open Font License. The license texts are in [assets/fonts](assets/fonts).
