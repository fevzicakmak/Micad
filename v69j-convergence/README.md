# v0.69j-convergence (diagnostic only)

Base: v0.69j-upper-scale. New module: `module.js`; `build.py` deterministically appends it to the previous source. No production design approvals or structural design locks are changed.

- CQC prefix convergence at 3, 6, 10 modes and optional 16-mode reference. Absolute differences and differences normalized by the reference maximum of each class/component/unit; zero-reference cancellation and near-repeated-mode boundaries explicitly flagged.
- Upper-region projection and total model participation are distinct. Neither the 2% convergence diagnostic nor an upper-region projection ratio is a definitive regulatory sufficiency result.
- `units.py`: boundary/rejection checks; `test.py MODEL X|Y SIGN [COUNT]`: independent NumPy arithmetic from the application's modal vectors and CQC matrix; `run-matrix.py`: sequential restartable 24-case run; `compare-solves.py`: separate 10/16 solves for R1 X+; `live.py`: actual Chromium panel calculation and input invalidation; `summarize.py`: result index. The 16-mode solve only tested for R1 X+.
- Prior upper-scale X+ tests preserved in `previous-xplus.json`, `W2-centered-xplus.json`, `W2-offset-xplus.json`; these are not counted again in the convergence summary.
- Test environment: Python + NumPy + Playwright Chromium; models `v68t/raw-*.json` and `v68tc/load-*.json`. Test evidence is numerical software verification, not independent engineering validation. Mobile-sized Chromium is not physical iPhone/WebKit.
- References: https://help.idecad.com.tr/ideCAD/modal-hesap-yoentemleri ; https://help.idecad.com.tr/ideCAD/mod-birlestirme-yoentemi ; https://help.idecad.com.tr/ideCAD/esdeger-bueyuetme-katsayisi .
