# NS4FX Mk.2 - upgraded mapping for Mixxx

This NS4FX mixxx mapping is thorougly and deeply upgraded version derived from original version included with version 2.6 (by Tomáš Bažant, Erik Puschendorf, Matthew Nicholson). What started as a minor update to fix some bugs that are present in the original quickly grew into a deep rewrite of logic to allow easier feature development. While I can't thank Tomáš, Erik and Matthew enough for the hard work they did developing original mapping I found it very hard to fix issues and develop new features due to how the code was structured, so I decided to completely change functinal logic. Thanks to this I was able to make use of button short/long presses, holding, edges and use LEDs in a different way (ie. blinking pattern to confirm selection). This new approach allowed me to quickly and cleanly implement A LOT of new features which (at least for me) are extremally useful while playing (aka. mixxxmaxxxing) and I hope you'll also find them useful.

# Features added in Mk.2 mapping
- **16 HotCues** - 2nd page of hotcues implemented instead of pitch play (Shift + CUE mode button) allowing to place more markers making working with longer tracks easier (or storing multiple predefined loops). Once you get used to it, you won't be able to go back to less.
- **Track preparation mode** - Ever find yourself switching between controller, mouse and keyboard while preparing tracks for a set? Not anymore, setup mode (Shift + Autoloop mode) allows for easy BPM/beatgrid adjustments, moving intro/outro markers, moving beatgrid by half etc. This made library preparation stage 2x faster and easier (at least for me)
- **Keylock remap** - moved keylock enable from pitch bend buttons to Scratch Banks (Shift + SAMPLE mode button)
- **Both STEM and FaderCuts** - Both STEM controls and FaderCuts mode are available at the same time (instead of Slicer mode). You can select it in the options if you want to have STEM mode instead of slicer and Fader cuts as Fader cuts or STEM as FaderCuts and Fader cuts instead of Slicer (shift + fader cuts)
- **Enchanced STEM controls** - On top of STEM controls present in "mk.1" mapping, it's now possible to apply (1) effect to each of the STEM channels. Shift hold STEM channel button (indicated by blinking) and then press effect you want applied. Unfortunately due to bugs in MIDI notes sent by the controller when pressing effect buttons while shift is down you have to release it. I will fix it but I have to change how effect logic works because it's impossible to workaround the midi note problem with the mk.1 implementation. To control depth/superknob of applied effect turn effect depth/superknob while holding shift+stem channel button
- **Loop anchor remap** - mapped loop anchor control to long press of loop toggle button. Change of anchor is confirmed by fast LED blnking (not affecting loop itself). Insanely useful. 
- **Preview deck control** - pressing knob button while track is highlighted loads it to preview deck and plays it. Second press stops it (and if selected ejects)
- **Preview deck hotcue scrolling** - if a track is playing on a preview deck then shift + knob turn will jump between cue points in the track so that it's easy to actually preview track without having to use mouse
- **Main/Booth gain and balance control** - PFL + fx_knob allow to control main/booth/balance for those rare cases when you have to adjust setup while playing 
- **Tempo range** - While this feature was in "mk.1" mapping it got upgraded with a soft takeover
- **Disabling Fx on a single deck** - Pressing shift + momentary effect enable (tigger pulled down) disables effect on this deck so it's possible to have it applied to one or both per side
- **Fixes** - all features present in the original mapping were fixed, there are no longer any errors/exceptions while playing causing mapping restart. 

That list is not complete and I will record a video exaplaining every detail.

# Code structure
I'm an embedded developper and this should explain why I implemented everything from scratch the hard way. I found typical component based logic quite limiting so I ditched it and implemented "buttons" and their logic myself. This allowed me to move event detection handling (short/long press; shift; edge detection; LED blinking etc) to a generic class instead of having to implement them for every button separately.
Another big differance from "mk.1" mapping and typical way of doing things was moving from virtual button logic to physical one - ie. in typical/"mk.1" mapping "LoopToggle" and "Reloop" buttons are handled separately because they send different MIDI values, here they're handled as the same physical button and their functions are just press/shift+press.

I've tried to make the code as readable and maintainable as possible, adding features became very easy and in the future more will follow. There are section markers in the code to make it easier to navigate
