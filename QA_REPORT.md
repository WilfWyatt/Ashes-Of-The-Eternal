# QA Report — Foundation 13.6

- Source patch applied to 13.5.
- JavaScript syntax check: see accompanying build validation.
- Industrial logic revised: charcoal can be invested in with stored timber even without immediate forest; smelter investment no longer waits for an existing charcoal kiln when sufficient timber reserves can bootstrap the fuel chain; industrial staffing is less dependent on the long surplus timer.
- Real-input production remains unchanged: ore and charcoal are consumed to create metal bars; smithies consume metal bars and planks to create tools.
- Not yet verified: end-to-end 200-year or 500-year production in a browser.


## Foundation 13.7 charcoal chain revision
- Charcoal kiln staffing no longer depends solely on the generic long food-surplus timer.
- Kiln production can use craftspeople and a portion of logger labour.
- Resource-rich settlements prioritise charcoal before smelter construction; smelter investment now requires both a mine and a charcoal kiln.
- JavaScript syntax is checked separately; a full 200/500-year run is not claimed as verified.
