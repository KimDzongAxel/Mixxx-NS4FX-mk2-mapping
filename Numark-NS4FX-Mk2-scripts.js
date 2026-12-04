/******************************
 *      CONFIG OPTIONS        *
 *****************************/
const EnableWheel = engine.getSetting("EnableWheel");
const ShiftLoadEjects = engine.getSetting("ShiftLoadEjects");
const OnlyActiveDeckEffect = engine.getSetting("OnlyActiveDeckEffect");
const displayVUFromBothDecks = engine.getSetting("displayVUFromBothDecks");
const defaultPadMode = engine.getSetting("defaultPadMode");
const useFadercutsAsStems = engine.getSetting("useFadercutsAsStems");
const useAdditionalHotcues = engine.getSetting("useAdditionalHotcues");
const exitSlipmodeAfterScratching = engine.getSetting("exitSlipmodeAfterScratching");
const useScratchBanksAsKeylock = engine.getSetting("useScratchBanksAsKeylock");
const KnobButtonLoadToPreviewDeck = engine.getSetting("KnobButtonLoadToPreviewDeck");
const usePadRollAsLoopAnchor = engine.getSetting("usePadRollAsLoopAnchor");
const usePitchPlayForMoreHotcues = engine.getSetting("usePitchPlayForMoreHotcues");
const faderCutsBeatRange = engine.getSetting("faderCutsBeatRange");
const rollBeatRange = engine.getSetting("rollBeatRange");
const useRollAsBeatgridAdjustmens = engine.getSetting("useRollAsBeatgridAdjustmens");

/******************************
 *    FORWARD DECLARATIONS    *
*****************************/
GlobalDecks = [];

SendValueToDeck = function(deckNumber, value) {
    for (let i = 0; i < GlobalDecks.length; i++) {
        const deck = GlobalDecks[i];
        if (deck) {
            console.warn(`Sending value to deck ${deck.number}: ${value}`);
        }
    }
};

var NS4FX = {};

NS4FX.dbg = function(str) {
    if (NS4FX.debug) {
        print(str);
    }
};

const DebugPrintf = NS4FX.dbg;

/******************************
 *      ENUMS AND MACROS      *
 *****************************/
const LED_ON = 0x7F;
const LED_OFF = 0x00;
const LED_DIM = 0x01;

const ButtonPressed = 0x7F;

const WheelTurnLeft = 0x7F; 
const WheelTurnRight = 0x01;

/******************************
 *   BUTTON LED MIDI CONFIG   *
 *****************************/
// Playback buttons ===============
const LED_playback_buttons_midi_chan  = 0x90;
const LED_play_button_note            = 0x00;
const LED_play_button_shift_note      = 0x04;
const LED_cue_button_note             = 0x01;
const LED_cue_button_shift_note       = 0x05;
const LED_sync_button_note            = 0x02;
const LED_sync_button_shift_note      = 0x06;
const LED_pfl_button_note             = 0x1B;
const LED_scratch_button_note         = 0x07;
const LED_scratch_button_shift_note   = 0x1D;

// Pad mode buttons ===============
const LED_pad_mode_button_midi_chan   = 0x94;
const LED_hotcue_button_note          = 0x00;
const LED_pitchplay_button_note       = 0x02;
const LED_hotcue_shift_note           = LED_pitchplay_button_note;

const LED_autoloop_button_note        = 0x0D;
const LED_roll_button_note            = 0x06;
const LED_autoloop_shift_note         = LED_roll_button_note;

const LED_fadercuts_button_note       = 0x07;
const LED_slicer_button_note          = 0x0E;
const LED_fadercuts_shift_note        = LED_slicer_button_note;

const LED_sampler_button_note         = 0x0B;
const LED_scratchbanks_button_note    = 0x0F;
const LED_sampler_shift_note          = LED_scratchbanks_button_note;
// Pad buttons 1-8 ================
const LED_pad_buttons_midi_chan       = 0x94;
const LED_pad_1_button_note           = 0x14;
const LED_pad_2_button_note           = 0x15;
const LED_pad_3_button_note           = 0x16;
const LED_pad_4_button_note           = 0x17;
const LED_pad_5_button_note           = 0x18;
const LED_pad_6_button_note           = 0x19;
const LED_pad_7_button_note           = 0x1A;
const LED_pad_8_button_note           = 0x1B;

const LED_pad_1_shift_note            = 0x1C;
const LED_pad_2_shift_note            = 0x1D;
const LED_pad_3_shift_note            = 0x1E;
const LED_pad_4_shift_note            = 0x1F;
const LED_pad_5_shift_note            = 0x20;
const LED_pad_6_shift_note            = 0x21;
const LED_pad_7_shift_note            = 0x22;
const LED_pad_8_shift_note            = 0x23;

// Loop controls ==================
const LED_loop_buttons_midi_chan      = 0x94;
const LED_loop_toggle_button_note     = 0x40;
const LED_loop_reloop_button_note     = 0x41;
const LED_loop_half_button_note       = 0x34;
const LED_loop_in_button_note         = 0x36;
const LED_loop_double_button_note     = 0x35;
const LED_loop_out_button_note        = 0x37;

const LED_loop_toggle_shift_note      = LED_loop_reloop_button_note;
const LED_loop_half_shift_note        = LED_loop_in_button_note;
const LED_loop_double_shift_note      = LED_loop_out_button_note;

// FX buttons =====================
const LED_fx_row1_buttons_midi_chan   = 0x98;
const LED_fx_1_button_note            = 0x00;
const LED_fx_hpf_button_note          = LED_fx_1_button_note;
const LED_fx_2_button_note            = 0x01;
const LED_fx_lpf_button_note          = LED_fx_2_button_note;
const LED_fx_3_button_note            = 0x02;
const LED_fx_flanger_button_note      = LED_fx_3_button_note;

const LED_fx_row2_buttons_midi_chan   = 0x99;
const LED_fx_4_button_note            = 0x03;
const LED_fx_echo_button_note         = LED_fx_4_button_note;
const LED_fx_5_button_note            = 0x04;
const LED_fx_reverb_button_note       = LED_fx_5_button_note;
const LED_fx_6_button_note            = 0x05;
const LED_fx_phaser_button_note       = LED_fx_6_button_note;

// Tap button =====================
const LED_tap_button_midi_chan        = 0x98;
const LED_tap_button_midi_note        = 0x09;


/***************************/
/*
/*     BUTTON TEMPLATE
/*
/***************************/
/**
 * Unified Button logic class replacing multiple incompatible ones that were in the original code
 * This class handles:
 * - Defining and creating button objects
 * - Assigning MIDI channels and notes for both input and output
 * - Processing periodic timed events (ie. LEDs blinking or detection of long button press)
 */
class GenericButton {
    constructor(options = {}) {
        // MIDI and channel configuration
        this.channel            = options.channel ?? 0;
        this.deckNumber         = options.deckNumber ?? 0;
        this.deckGroup          = options.deckGroup ?? `[Channel${this.deckNumber}]`;
        this.ledMidiNote        = options.ledMidiNote ?? 0;
        this.ledMidiChan        = options.ledMidiChan ?? 0x90 + this.channel;
        this.ledOnValue         = options.ledOnValue ?? LED_ON;
        this.ledOffValue        = options.ledOffValue ?? LED_OFF;
        this.buttonNumber       = options.buttonNumber ?? 0; // Basically only for pad and FX buttons
        this.buttonType         = options.buttonType ?? "";

        // Shift MIDI and channel configuration
        // Shift state LEDs have different midi channels and notes (for some reason...)
        this.ledMidiShiftNote    = options.ledMidiShiftNote ?? 0;
        this.ledMidiShiftChan    = options.ledMidiShiftChan ?? 0x90 + this.channel;


        // Optional callbacks
        // Button press events
        this.buttonPressAction              = options.buttonPressAction ?? null;
        this.buttonPressShiftAction         = options.buttonPressShiftAction ?? null;
        this.buttonLongPressAction          = options.buttonLongPressAction ?? null;
        this.buttonLongPressShiftAction     = options.buttonLongPressShiftAction ?? null;
        this.buttonHoldAction               = options.buttonHoldAction ?? null;
        this.buttonHoldShiftAction          = options.buttonHoldShiftAction ?? null;
        this.buttonHoldPeriodicAction       = options.buttonHoldPeriodicAction ?? null;
        this.buttonHoldPeriodicShiftAction  = options.buttonHoldPeriodicShiftAction ?? null;

        // Key pressed or released (down/up) events
        this.keyUpAction            = options.keyUpAction ?? null;
        this.keyDownAction          = options.keyDownAction ?? null;
        this.keyUpShiftAction       = options.keyUpShiftAction ?? null;
        this.keyDownShiftAction     = options.keyDownShiftAction ?? null;

        this.connection = options.connection ?? null;
        this.makeConnection = options.makeConnection ?? null;
        this.asyncUpdate = options.asyncUpdate ?? null;
        this.setEngineState = options.setEngineState ?? null; // works only when used with asyncUpdate, allows setting mixxx engine value (ie. enable pfl)

        // Timer events
        this.timerAction            = options.timerAction ?? null;

        // Internal state
        this.ledState               = LED_OFF;
        this.shiftLedState          = LED_OFF;
        this.isPressed              = false;
        this.isShifted              = false;
        this.wasShifted             = false;
        this.isLongPress            = false;
        this.longPressTimeCount     = 0;
        this.isBlinking             = false;
        this.isShiftBlinking        = false;
        this.isShutdown             = false;
        this.isDisconnected         = false;

        this.ignoreAsync            = false; // This feels like a hack (which it is) but I'm done trying to find a cleaner solution
        this.doLedSequence          = false; // Do a fancy LED sequence when hotcue is defined or deleted

        // Config
        this.longPressTime          = options.longPressTime ?? 5; // 5 * 100ms | long press is activated after 0.5s
        this.ledBlinkTime           = options.ledBlinkTime ?? 10; // This is full period ON+OFF state (so 2x of how long you want led to be ON)
        this.ledDutyCycle           = options.ledDutyCycle ?? 0.5 // This is how long led will be ON during cycle, so 0.5 is half and 0.2 is 1/5th
    }

    //****************************** */
    //        KEY SECTION
    //****************************** */
    // XML-facing MIDI input callback.
    input(channel, control, value, status, group) {
        console.warn(`[BUTTON] input event on channel ${channel}, control ${control.toString(16)}, value ${value.toString(16)}, status ${status.toString(16)}, group ${group}`);

        if (this.isShutdown || this.isDisconnected) {
            return;
        }

        const pressed = this.IsPressed(channel, control, value, status, group);
        this.isShifted = NS4FX.shift;

        if (pressed === null) {
            return;
        }

        if (pressed && !this.isPressed) {
            this.isPressed = true;
            this.KeyDown(channel, control, value, status, group);
            this.wasShifted = this.isShifted;
        } else if (!pressed && this.isPressed) {
            this.isPressed = false;
            this.KeyUp(channel, control, value, status, group);
            if (this.isLongPress) {
                this.ButtonLongPress(channel, control, value, status, group);
                this.isLongPress = false;
                this.longPressTimeCount = 0;
            } else {
                this.ButtonPress(channel, control, value, status, group);
            }
            this.wasShifted = false;
        }
    }

    // Default MIDI Note On / Note Off interpretation.
    // Override this for controllers using other protocols.
    IsPressed(channel, control, value, status, group) {
        const command = status & 0xF0;

        if (command === 0x80) {
            return false; // Note Off
        }

        if (command === 0x90) {
            return value !== 0; // Note On, velocity zero = release
        }

        return null; // Unsupported message
    }

    // Overridable behavior hooks.
    ButtonPress(channel, control, value, status, group) {
        if (!this.wasShifted) {
            if (this.buttonPressAction)
                this.buttonPressAction(channel, control, value, status, group);
        } else {
            if (this.buttonPressShiftAction)
                this.buttonPressShiftAction(channel, control, value, status, group);
        }
    }

    ButtonLongPress(channel, control, value, status, group) {
        if (!this.wasShifted) {
            if (this.buttonLongPressAction)
                this.buttonLongPressAction(channel, control, value, status, group);
        } else {
            if (this.buttonLongPressShiftAction)
                this.buttonLongPressShiftAction(channel, control, value, status, group);
        }
    }

    ButtonHold(channel, control, value, status, group) {
        console.warn("ButtonHold called");
        if (!this.wasShifted) {
            if (this.buttonHoldAction)
                this.buttonHoldAction();
        } else {
            if (this.buttonHoldShiftAction)
                this.buttonHoldShiftAction();
        }
    }

    ButtonHoldPeriodic(channel, control, value, status, group) {
        if (!this.wasShifted) {
            if (this.buttonHoldPeriodicAction)
                this.buttonHoldPeriodicAction();
        } else {
            if (this.buttonHoldPeriodicShiftAction)
                this.buttonHoldPeriodicShiftAction();
        }
    }

    KeyDown(channel, control, value, status, group) {
        if (!this.isShifted) {
            if (this.keyDownAction) {
                this.keyDownAction();
            }
        } else {
            if (this.keyDownShiftAction) {
                this.keyDownShiftAction();
            }
        }
    }

    KeyUp(channel, control, value, status, group) {
        if (!this.wasShifted) {
            if (this.keyUpAction) {
                this.keyUpAction();
            }
        } else {
            if (this.keyUpShiftAction) {
                this.keyUpShiftAction();
            }
        }
    }

    //****************************** */
    //        LED SECTION
    //****************************** */
    LedBlinkEnable(value) {
        if (this.isDisconnected || this.isShutdown) {
            return;
        }

        this.isBlinking = (Boolean(value));
    }

    LedShiftBlinkEnable(value) {
        this.isShiftBlinking = (Boolean(value));
    }

    // value is increments of 100ms!!!
    LedBlinkSetPeriod(value) {
        if (Number.isInteger(value)) {
            this.ledBlinkTime = value;
        } else {
            console.warn(`[BUTTON ASSERT] Led Blink period has to be an integer (multiply of 100ms)!`);
        }
    }

    LedRestoreState() {
        console.warn(`[BUTTON_DEBUG] Restoring LED state for ${this.deckGroup} on ${this.buttonType}`);
        this.SetLED(this.ledState);
    }

    ToggleLED() {
        // If the value is neither on or off then just assume it's off
        this.SetLED(this.ledState == this.ledOnValue ? this.ledOffValue : this.ledOnValue);
    }

    SetLED(ledState) {
        // This is a little bit tricky/hacky
        // LED can be set with either true/false or by directly setting the state
        // if true/false is passed as argument it will set ON or OFF value
        // if a direct value (ON/OFF/DIM) is specified it will be set instead

        if ((this.deckGroup == "[Channel1]") && (this.buttonType == "hotcue_mode")) {
            console.warn("filefilefilefilefile");
            console.trace();

        }

        if (this.isDisconnected || this.isShutdown) {
            return;
        }

        let realLedState = ledState;
        if (ledState === true || ledState === false) {
            realLedState = ledState ? this.ledOnValue : this.ledOffValue;
        }

        this.ledState = realLedState;
        this.output(this.ledState);
    }

    SetShiftLED(ledState) {
        let realLedState = ledState;
        if (ledState === true || ledState === false) {
            realLedState = ledState ? this.ledOnValue : this.ledOffValue;
        }

        this.shiftLedState = realLedState;
        this.output(this.shiftLedState, true);
    }

    // XML-facing LED update method.
    output(ledState, shifted = false) {
        //console.warn(`Sending LED state ${ledState} on channel ${this.ledMidiChan} on note ${this.ledMidiNote}`);
        if (shifted) {
            midi.sendShortMsg(this.ledMidiChan, this.ledMidiShiftNote, ledState);
        } else {
            midi.sendShortMsg(this.ledMidiChan, this.ledMidiNote, ledState);
        }
    }

    //****************************** */
    //        TIMED SECTION
    //     TIMER HAS TO BE 100ms!!!
    //****************************** */
    ProcessTimer(timerCount) {
        if (this.isShutdown || this.isDisconnected) {
            return;
        }

        if (this.timerAction) {
            this.timerAction();
        }

        // internal button timer logic
        // long press detection
        if (this.isPressed) {
            console.warn("Button is pressed");
            if (this.longPressTimeCount >= this.longPressTime) {
                console.warn("Long press detected");
                if (!this.isLongPress) {
                    console.warn("Triggering ButtonHold action");
                    this.ButtonHold(); // Trigger the hold action once when long press is detected but only once
                }

                this.isLongPress = true;
                this.ButtonHoldPeriodic(); // Perform periodic action while button is held down
            } else {
                this.longPressTimeCount++;
            }
        } else {
            this.longPressTimeCount = 0;
        }

        // led blinking
        if (this.isBlinking || this.isShiftBlinking) {
            // Synchronizing all blinking LEDs to common start point
            if (timerCount % this.ledBlinkTime == 0) {
                if (this.isBlinking) {
                    this.SetLED(this.ledOnValue);
                }
                if (this.isShiftBlinking) {
                    this.SetShiftLED(this.ledOnValue);
                }
            }

            if (timerCount % this.ledBlinkTime == Math.floor(this.ledBlinkTime * this.ledDutyCycle)) {
                if (this.isBlinking) {
                    this.SetLED(this.ledOffValue);
                }
                if (this.isShiftBlinking) {
                    this.SetShiftLED(this.ledOffValue);
                }
            }
        }
    }

    Connect() {
        this.isDisconnected = false;
        this.LedRestoreState();
    }

    Disconnect() {
        this.output(LED_OFF);
        this.isPressed =        false;
        this.wasShifted =       false;
        this.isLongPress =      false;
        this.isBlinking =       false;
        this.isShiftBlinking =  false;
        this.longPressTimeCount = 0;
        this.isDisconnected =   true;
    }

    Disable() {
        this.Disconnect();
        this.isDisconnected = false;
    }

    Shutdown() {
        this.Disable();
        this.isShutdown = true;
    }
}

/***************************/
/*
/*  BUTTON TIMER SCHEDULER
/*
/***************************/
class ButtonTimer {
    constructor() {
        this.buttonsList    = [];
        this.timer100ms     = null;
        this.timerCounter   = 0;

        this.timerRollover  = 1000;
    }

    RegisterButton(button) {
        this.buttonsList.push(button);
    }

    Start() {
        this.timerCounter   = 0;

        if (this.timer100ms === null) {
            this.timer100ms = engine.beginTimer(
                100,
                () => this.ProcessTimer100ms()
            );
        }
    }

    ProcessTimer100ms() {
        if (++this.timerCounter >= this.timerRollover) {
            this.timerCounter = 0;
        }

        for (const button of this.buttonsList) {
            button.ProcessTimer(this.timerCounter);
        }
    }

    Stop() {
        if (this.timer100ms !== null) {
            engine.stopTimer(this.timer100ms);
            this.timer100ms = null;
        }
    }
}

/***************************/
/*
/*  DEFERED TASK HANDLER
/*
/***************************/
// Unfotunately Mixxx engine runs in a different thread to the one running JS controller mapping
// This means that any tasks that need to interact with the engine state must be deferred
// to ensure they are executed in the correct context and avoid race conditions.
// 
// Best way to handle this is to queue tasks and execute them after a short delay so that
// the engine has time to process the previous commands and the tasks are executed in the correct context.
//
// One case where this race condition is very problematic is when new track is loaded and we want to restore
// hotcues for the track that is being loaded. If we execute the restoration immediately, 
// it will still load hotcues for the previous track, becasue the new track is not yet loaded. 
// Same goes for autoloops where after setting new loop length etc.
//
// Defered tasks are callbacks to a function that will be executed after a roughly specified delay +-20ms 
// because that is the minimal timer resolution

class DelayedTaskScheduler {
    constructor() {
        this.tasks = [];
        this.busy = false;
    }

    addDelayedTask(callback, delay_ms) {
        //console.warn(`Adding delayed task with delay ${delay_ms}ms`);
        var execTime = Date.now() + delay_ms;
        this.tasks.push({ callback, execTime });
        //console.warn(`Scheduled tasks: ${this.tasks.length}`);
    }

    processTasks() {
        if (this.tasks.length === 0 || this.busy) {
            return;
        }
        this.busy = true;
        //console.warn(`Processing delayed tasks ${this.tasks.length}`);
        const now = Date.now();
        for (let i = 0; i < this.tasks.length; i++) {
            const task = this.tasks[i];
            if (task.execTime <= now) {
                task.callback();
                this.tasks.splice(i, 1);
            }
        }
        this.busy = false; // Mark the scheduler as not busy after processing tasks
    }
}
const delayedTaskScheduler = new DelayedTaskScheduler();

function addDeferredTask(callback, delay_ms) {
    var execTime = Date.now() + delay_ms;
    deferredTasks.push({ callback, delay_ms});
}

NS4FX.testMidi = function(status, control, value) {
    midi.sendShortMsg(status, control, value);
    NS4FX.dbg(`Sent test MIDI: status=${status.toString(16)}, control=${control.toString(16)}, value=${value.toString(16)}`);
};

NS4FX.init = function(id, debug) {
    NS4FX.debug = debug;
    NS4FX.dbg("NS4FX.init started.");

    NS4FX.id = id;

    NS4FX.dbg(`useFadercutsAsStems is ${useFadercutsAsStems}`);

    // Create timer for button timed events
    NS4FX.buttonTimer = new ButtonTimer();
    NS4FX.buttonTimer.Start();


    // decks
    NS4FX.decks = new components.ComponentContainer();
    NS4FX.decks[1] = new NS4FX.Deck(1, 0x00);
    NS4FX.decks[2] = new NS4FX.Deck(2, 0x01);
    NS4FX.decks[3] = new NS4FX.Deck(3, 0x02);
    NS4FX.decks[4] = new NS4FX.Deck(4, 0x03);

    GlobalDecks[0] = NS4FX.decks[1];
    GlobalDecks[1] = NS4FX.decks[2];
    GlobalDecks[2] = NS4FX.decks[3];
    GlobalDecks[3] = NS4FX.decks[4];

    NS4FX.stemsHeldForVolumeControl = [];
    // This component handles the BEATS knob.
    // When a stem pad is held, this knob adjusts the stem's volume (or effect amount if SHIFT is also held).
    // If no stem pad is held, it controls the superknob for both effect units.
    NS4FX.beatsKnob = new components.Encoder({
        input: function(_channel, control, value, _status, group) {
            if (NS4FX.stemsHeldForVolumeControl.length > 0) {
                let controlSuffix;
                if (value === WheelTurnRight) { // Turned right
                    controlSuffix = "_up_small";
                } else { // Turned left (0x7F)
                    controlSuffix = "_down_small";
                }
                for (const button of NS4FX.stemsHeldForVolumeControl) {
                    if (NS4FX.shift) {
                        // Shift is held: control the QuickEffect's super1 parameter for the stem.
                        group = `[QuickEffectRack1_[Channel${button.deckNumber}_Stem${button.buttonNumber}]]`;
                        control = "super1";
                    } else {
                        // No shift, control the stem's volume
                        group = `[Channel${button.deckNumber}_Stem${button.buttonNumber}]`;
                        control = "volume";
                    }
                    engine.setValue(group, control + controlSuffix, 1);
                }
            } else if (NS4FX.decks[1].pfl_button.isPressed || 
                       NS4FX.decks[2].pfl_button.isPressed || 
                       NS4FX.decks[3].pfl_button.isPressed || 
                       NS4FX.decks[4].pfl_button.isPressed) {
                //PFL / headphone cue is active, control gain of main/booth
                if (NS4FX.decks[1].pfl_button.isPressed) {
                    const boothGain = engine.getValue(group, "booth_gain");
                    if (value === WheelTurnRight && boothGain < 5) { // Turned right
                        engine.setValue(group, "booth_gain", boothGain + 0.01);
                    } else { // Turned left (0x7F)
                        if (boothGain > 0) {
                            engine.setValue(group, "booth_gain", boothGain - 0.01);
                        }
                    }
                }
                
                if (NS4FX.decks[2].pfl_button.isPressed) {
                    const gain = engine.getValue(group, "gain");
                    if (value === WheelTurnRight && gain < 5) { // Turned right
                        engine.setValue(group, "gain", gain + 0.01);
                    } else { // Turned left (0x7F)
                        if (gain > 0) {
                            engine.setValue(group, "gain", gain - 0.01);
                        }
                    }
                }
                
                if (NS4FX.decks[3].pfl_button.isPressed) {
                    const balance = engine.getValue(group, "balance");
                    if (value === WheelTurnRight && balance < 1) { // Turned right
                        engine.setValue(group, "balance", balance + 0.01);
                    } else { // Turned left (0x7F)
                        if (balance > -1) {
                            engine.setValue(group, "balance", balance - 0.01);
                        }
                    }
                }
            } else {
                // If no stem pad is held...
                if (NS4FX.shift) {
                    // control master volume
                    const group = "[Master]";
                    if (value === WheelTurnRight) { // Turned right
                        engine.setValue(group, "gain_up_small", 1);
                    } else { // Turned left (0x7F)
                        engine.setValue(group, "gain_down_small", 1);
                    }
                } else {
                    // control the superknob of the effect units.
                    const effectUnits = ["[EffectRack1_EffectUnit1]", "[EffectRack1_EffectUnit2]"];
                    for (let i = 0; i < effectUnits.length; i++) {
                        const unitGroup = effectUnits[i];
                        if (value === WheelTurnRight) { // Turned right
                            engine.setValue(unitGroup, "super1_up_small", 1);
                        } else { // Turned left (0x7F)
                            engine.setValue(unitGroup, "super1_down_small", 1);
                        }
                    }
                }
            }
        }
    });
    // This component handles the crossfader.
    // It's necessary because the NS4FX sends hardware-level fader cut MIDI messages
    // when the Fader Cuts pad mode is active. We need to intercept and ignore these
    // messages when we are using that mode for stem control.
    NS4FX.crossfader = new components.Pot({
        group: "[Master]",
        inKey: "crossfader",
        input: function(channel, control, value, status, group) {
            if (useFadercutsAsStems) {
                if (NS4FX.decks[1].active_pad_mode === "stems" || 
                    NS4FX.decks[2].active_pad_mode === "stems" || 
                    NS4FX.decks[3].active_pad_mode === "stems" || 
                    NS4FX.decks[4].active_pad_mode === "stems") {
                    return; // In stems mode, so do nothing.
                }
            }
            // If not in stems mode, process the crossfader movement as normal.
            components.Pot.prototype.input.call(this, channel, control, value, status, group);
        }
    });

    // Deck switching sends the command 2 times, from current and next. This flag helps ignore the duplicate.
    NS4FX.ignore_deck_switch = true;
    // effects
    NS4FX.effectUnit = new NS4FX.EffectUnit();
    const effects = [
        {unit: 1, slot: 1, id: 9, meta: 0.9},
        {unit: 1, slot: 2, id: 9, meta: 0.1},
        {unit: 1, slot: 3, id: 10, meta: 1},
        {unit: 2, slot: 1, id: 8, meta: 1},
        {unit: 2, slot: 2, id: 12, meta: 1},
        {unit: 2, slot: 3, id: 18, meta: 1}
    ];

    effects.forEach(function(effect) {
        const group = `[EffectRack1_EffectUnit${effect.unit}_Effect${effect.slot}]`;
        engine.setParameter(group, "meta", effect.meta);
        engine.setValue(group, "clear", 1);
        for (let i = 0; i < effect.id; ++i) {
            engine.setValue(group, "effect_selector", 1);
        }
    });

    // set up two banks of samplers, 4 samplers each
    if (engine.getValue("[App]", "num_samplers") < 8) {
        engine.setValue("[App]", "num_samplers", 8);
    }
    NS4FX.sampler_all = new components.ComponentContainer();
    NS4FX.sampler_all[1] = new NS4FX.Sampler(1);
    NS4FX.sampler_all[2] = new NS4FX.Sampler(5);

    NS4FX.sampler = NS4FX.sampler_all[1];
    NS4FX.sampler_all[2].forEachComponent(function(component) {
        component.disconnect();
    });


    // headphone gain
    NS4FX.head_gain = new NS4FX.HeadGain(NS4FX.sampler_all);

    // exit demo mode
    const byteArray = [0xF0, 0x00, 0x01, 0x3F, 0x7F, 0x3A, 0x60, 0x00, 0x04, 0x04, 0x01, 0x00, 0x00, 0xF7];
    midi.sendSysexMsg(byteArray, byteArray.length);

    // initialize some leds
    // Initialize effect LEDs
    NS4FX.effectUnit.effects.forEach(function(effect) {
        const button = NS4FX.effectUnit.effectButtons[effect.name];
        if (button && button.trigger) {
            button.trigger();
        }
    });

    NS4FX.decks.forEachComponent(function(component) {
        component.trigger();
    });

    // Initialize all button LEDs
    /*for (let i = 1; i <= 4; i++) {
        console.warn(`Initializing button LEDs for deck ${NS4FX.decks[i].number}`);
        NS4FX.decks[i].SetAllLeds(LED_OFF);
    }*/

    // Initialize all decks to hotcue pad mode
/*    console.warn(`Setting default pad mode to ${defaultPadMode}`);
    NS4FX.decks[1].change_pad_mode(`${defaultPadMode}`);
    NS4FX.decks[2].change_pad_mode(`${defaultPadMode}`);
    NS4FX.decks[3].change_pad_mode(`${defaultPadMode}`);
    NS4FX.decks[4].change_pad_mode(`${defaultPadMode}`);
*/

    NS4FX.browse = new NS4FX.BrowseKnob();

    // helper functions
    const led = function(group, key, midi_channel, midino) {
        if (engine.getValue(group, key)) {
            midi.sendShortMsg(0x90 | midi_channel, midino, LED_ON);
        } else {
            midi.sendShortMsg(0x80 | midi_channel, midino, LED_OFF);
        }
    };

    // init a bunch of channel specific leds
    for (let i = 0; i < 4; ++i) {
        const group = `[Channel${i + 1}]`;

        // keylock indicator
        led(group, "keylock", i, 0x0D);

        // slip indicator
        led(group, "slip_enabled", i, 0x0F);

        // start / fwd / back keys
        midi.sendShortMsg(0x94 + i, 0x18, 0x00);
        midi.sendShortMsg(0x94 + i, 0x19, 0x00);
        midi.sendShortMsg(0x94 + i, 0x1A, 0x00);
        midi.sendShortMsg(0x94 + i, 0x1B, 0x00);

        // initialize wheel mode (and leds)
        NS4FX.wheel[i] = EnableWheel;
        midi.sendShortMsg(0x90 | i, 0x07, EnableWheel ? LED_ON : LED_DIM);
    }

    // zero vu meters
    midi.sendShortMsg(0xB0, 0x1F, 0);
    midi.sendShortMsg(0xB1, 0x1F, 0);
    midi.sendShortMsg(0xB2, 0x1F, 0);
    midi.sendShortMsg(0xB3, 0x1F, 0);

    // setup elapsed/remaining tracking
    engine.makeConnection("[Controls]", "ShowDurationRemaining", NS4FX.timeElapsedCallback);

    // setup vumeter tracking
    engine.makeUnbufferedConnection("[Channel1]", "vu_meter_left", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel1]", "vu_meter_right", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel2]", "vu_meter_left", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel2]", "vu_meter_right", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel3]", "vu_meter_left", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel3]", "vu_meter_right", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel4]", "vu_meter_left", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Channel4]", "vu_meter_right", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Main]", "vu_meter_left", NS4FX.vuCallback);
    engine.makeUnbufferedConnection("[Main]", "vu_meter_right", NS4FX.vuCallback);

    // setup bpm arrow tracking
    for (let i = 1; i <= 4; i++) {
        (function(deckNum) {
            engine.makeConnection(`[Channel${deckNum}]`, "bpm", function(_value) {
                // When a deck's BPM changes, update its arrows and its opposite's arrows.
                NS4FX.updateBpmArrows(deckNum);
                let oppositeDeckNum;
                if (deckNum === 1) { oppositeDeckNum = 2; } else if (deckNum === 2) { oppositeDeckNum = 1; } else if (deckNum === 3) { oppositeDeckNum = 4; } else if (deckNum === 4) { oppositeDeckNum = 3; }
                NS4FX.updateBpmArrows(oppositeDeckNum);
            });
        })(i);
    }

    // object to hold left and right VU levels for each channel
    NS4FX.vu_levels = {};
    for (let i = 1; i <= 4; i++) {
        NS4FX.vu_levels[`[Channel${i}]`] = {left: 0, right: 0};
    }

    NS4FX.dbg("NS4FX.init finished");
};

NS4FX.shutdown = function() {
    // note: not all of this appears to be strictly necessary, things work fine
    // with out this, but Serato has been observed sending these led reset
    // messages during shutdown. The last sysex message may be necessary to
    // re-enable demo mode.

    // turn off a bunch of channel specific leds
    for (let i = 0; i < 4; ++i) {
        // pfl/cue button leds
        midi.sendShortMsg(0x90 | i, 0x1B, LED_DIM);

        // loop leds
        midi.sendShortMsg(0x80 | i + 5, 0x32, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x33, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x34, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x35, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x38, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x39, LED_OFF);

        // play leds
        midi.sendShortMsg(0x90 | i, 0x00, LED_DIM);
        midi.sendShortMsg(0x90 | i, 0x04, LED_DIM);

        // sync leds
        midi.sendShortMsg(0x90 | i, 0x00, 0x02); // ???
        midi.sendShortMsg(0x90 | i, 0x04, 0x03); // ???

        // cue leds
        midi.sendShortMsg(0x90 | i, 0x00, 0x01); // ???
        midi.sendShortMsg(0x90 | i, 0x04, 0x05); // ???

        // hotcue leds
        midi.sendShortMsg(0x80 | i + 5, 0x18, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x19, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x1A, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x1B, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x20, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x21, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x22, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x23, LED_OFF);

        // auto-loop leds
        midi.sendShortMsg(0x80 | i + 5, 0x14, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x15, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x16, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x17, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x1C, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x1D, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x1E, LED_OFF);
        midi.sendShortMsg(0x80 | i + 5, 0x1F, LED_OFF);

        // update spinner and position indicator
        midi.sendShortMsg(0xB0 | i, 0x3F, LED_OFF);
        midi.sendShortMsg(0xB0 | i, 0x06, LED_OFF);

        // keylock indicator
        midi.sendShortMsg(0x80 | i, 0x0D, LED_OFF);

        // turn off bpm arrows
        midi.sendShortMsg(0x80 | i, 0x0A, LED_OFF); // down arrow off
        midi.sendShortMsg(0x80 | i, 0x09, LED_OFF); // up arrow off

        // turn off slip indicator
        midi.sendShortMsg(0x80 | i, 0x0F, LED_OFF);

        // turn off wheel button leds
        midi.sendShortMsg(0x80 | i, 0x07, LED_OFF);
    }

    // dim FX leds
    midi.sendShortMsg(0x98, 0x00, LED_DIM);
    midi.sendShortMsg(0x98, 0x01, LED_DIM);
    midi.sendShortMsg(0x98, 0x02, LED_DIM);
    midi.sendShortMsg(0x99, 0x00, LED_DIM);
    midi.sendShortMsg(0x99, 0x01, LED_DIM);
    midi.sendShortMsg(0x99, 0x02, LED_DIM);

    // turn off sampler leds
    midi.sendShortMsg(0x8F, 0x21, LED_OFF);
    midi.sendShortMsg(0x8F, 0x22, LED_OFF);
    midi.sendShortMsg(0x8F, 0x23, LED_OFF);
    midi.sendShortMsg(0x8F, 0x24, LED_OFF);

    // zero vu meters
    midi.sendShortMsg(0xBF, 0x44, LED_OFF);
    midi.sendShortMsg(0xBF, 0x45, LED_OFF);

    // send final shutdown message
    const byteArray = [0xF0, 0x00, 0x20, 0x7F, 0x02, 0xF7];
    midi.sendSysexMsg(byteArray, byteArray.length);
};

NS4FX.EffectUnit = function() {
    const self = this;
    this.deck1 = true;
    this.deck2 = true;
    this.switch_active_left = false;
    this.switch_active_right = false;

    this.toggleEffect = function(effectName, stemEffectGroup = null) {
        const effect = this.effects.find(e => e.name === effectName);
        if (!effect) { return; }

        const group = `[EffectRack1_EffectUnit${effect.unit}_Effect${this.effects.filter(e => e.unit === effect.unit).indexOf(effect) + 1}]`;
        if (stemEffectGroup) {
            const effectIndex = engine.getValue(group, "loaded_effect");
            engine.setValue(stemEffectGroup, "loaded_effect", effectIndex);
            const isEnabled = engine.getValue(stemEffectGroup, "enabled");
            engine.setValue(stemEffectGroup, "enabled", !isEnabled);

            this.updateEffectLedForStem(stemEffectGroup);
            return;
        }

        // Get the current state of the effect and toggle it
        const isEnabled = engine.getValue(group, "enabled");
        engine.setValue(group, "enabled", !isEnabled);

        this.updateEffectButtons();
    };

    this.clearEffectLedforStem = function() {
        this.effects.forEach(function(effect) {
            console.warn(`[EFFECT] Clearing effect LED for stem: ${effect.name}`);
            const group = `[EffectRack1_EffectUnit${effect.unit}_Effect${self.effects.filter(e => e.unit === effect.unit).indexOf(effect) + 1}]`;
            self.effectButtons[effect.name].output(LED_OFF);
        });
        console.warn(`[EFFECT] ==========================================================`);
    };

    this.updateEffectLedForStem = function(stemEffectGroup, restoreNormalButtonState = null) {
        if (restoreNormalButtonState) {
            this.updateEffectButtons();
        }

        this.effects.forEach(function(effect) {
            const group = `[EffectRack1_EffectUnit${effect.unit}_Effect${self.effects.filter(e => e.unit === effect.unit).indexOf(effect) + 1}]`;
            console.warn(`[EFFECT] checking effect LED for stem: ${effect.name}`);
            console.warn(`[EFFECT] Stem effect index = : ${engine.getValue(stemEffectGroup, "loaded_effect")}`);
            console.warn(`[EFFECT] Current effect ${effect.name} index = : ${engine.getValue(group, "loaded_effect")}`);
            const match = engine.getValue(group, "loaded_effect") == engine.getValue(stemEffectGroup, "loaded_effect");
            self.effectButtons[effect.name].output(match ? LED_ON : LED_OFF);
            if (match) {
                console.warn(`[EFFECT] Effect ${effect.name} matches the stem effect`);
            }
            console.warn(`[EFFECT] ==========================================================`);
        });
    };

    this.updateEffectButtons = function() {
        const self = this;

        this.effects.forEach(function(effect) {
            const group = `[EffectRack1_EffectUnit${effect.unit}_Effect${self.effects.filter(e => e.unit === effect.unit).indexOf(effect) + 1}]`;
            const isEnabled = engine.getValue(group, "enabled");
            self.effectButtons[effect.name].output(isEnabled ? LED_ON : LED_OFF);
        });
    };

    this.dryWetKnob = new components.Pot({
        midi: [0xB8, 0x04],
        group: "[EffectRack1_EffectUnit1]",
        inKey: "mix",
        input: function(_channel, _control, value, _status, _group) {
            const newValue = value / 127;
            engine.setValue("[EffectRack1_EffectUnit1]", "mix", newValue);
            engine.setValue("[EffectRack1_EffectUnit2]", "mix", newValue);
        }
    });

    this.effects = [
        {name: "hpf", status: 0x98, control: 0x00, unit: 1},
        {name: "lpf", status: 0x98, control: 0x01, unit: 1},
        {name: "flanger", status: 0x98, control: 0x02, unit: 1},
        {name: "echo", status: 0x99, control: 0x03, unit: 2},
        {name: "reverb", status: 0x99, control: 0x04, unit: 2},
        {name: "phaser", status: 0x99, control: 0x05, unit: 2}
    ];
    this.activeEffect = null;

    this.effectButtons = {};
    this.effects.forEach(function(effect) {
        self.effectButtons[effect.name] = new components.Button({
            midi: [effect.status, effect.control],
            group: `[EffectRack1_EffectUnit${effect.unit}]`,
            inKey: "enabled",
            input: function(_channel, _control, value, _status, _group) {
                console.warn(`[EFFECT BUTTON] Input received for effect ${effect.name} with value ${value}`);
                if (value === ButtonPressed) {
                     if (NS4FX.stemsHeldForVolumeControl.length > 0) {
                        // Toggle the effect for each stem currently held for volume control.
                        for (const button of NS4FX.stemsHeldForVolumeControl) {
                            const stemEffectGroup = `[QuickEffectRack1_[Channel${button.deckNumber}_Stem${button.buttonNumber}]_Effect1]`;
                            self.toggleEffect(effect.name, stemEffectGroup);
                        }
                    } else {
                        // If no stems are held for volume control, toggle the main effect as usual.
                        self.toggleEffect(effect.name);
                    }
                }
            }
        });
    });

    this.setEffectUnitsForChannel = function(channel, active) {
        const unit1 = "[EffectRack1_EffectUnit1]";
        const unit2 = "[EffectRack1_EffectUnit2]";
        const groupKey = `group_[Channel${channel}]_enable`;

        engine.setValue(unit1, groupKey, active);
        engine.setValue(unit2, groupKey, active);

        console.warn(`[EFFECT UNITS] Set effect units for channel ${channel} to ${active}`);

        if (channel === 1 || channel === 3) {
            this.switch_active_left = active;
        } else {
            this.switch_active_right = active;
        }
    };

    // Linker Switch (Deck 1)
    this.leftSwitch = function(_channel, _control, value, _status, _group) {
        const active = value !== 0x00;
        const inactiveDeck = this.deck1 ? 3 : 1;
        const activeDeck = this.deck1 ? 1 : 3;
        const isActive = deck => (deck === activeDeck) || !OnlyActiveDeckEffect;

        if (NS4FX.shift && !OnlyActiveDeckEffect && value == 0x02) { // 0x02 == momentart switch
            GlobalDecks[activeDeck - 1].effectsEnabled = !GlobalDecks[activeDeck - 1].effectsEnabled;
            return;
        }

        console.warn(`[EFFECT SWITCH] Left switch: active=${active}, inactiveDeck=${inactiveDeck}, activeDeck=${activeDeck}`);
        console.warn(`[EFFECT SWITCH] Left switch: GlobalDecks[${activeDeck - 1}] effectsEnabled=${GlobalDecks[activeDeck - 1].effectsEnabled}`);
        console.warn(`[EFFECT SWITCH] Left switch: GlobalDecks[${inactiveDeck - 1}] effectsEnabled=${GlobalDecks[inactiveDeck - 1].effectsEnabled}`);

        if (!NS4FX.shift) {
            console.warn(`[EFFECT SWITCH] Left switch: active=${active}, inactiveDeck=${inactiveDeck}, activeDeck=${activeDeck}`);
            this.setEffectUnitsForChannel(inactiveDeck, isActive(inactiveDeck) && active && GlobalDecks[inactiveDeck - 1].effectsEnabled);
            this.setEffectUnitsForChannel(activeDeck, isActive(activeDeck) && active && GlobalDecks[activeDeck - 1].effectsEnabled);
        }
    };

    this.rightSwitch = function(_channel, _control, value, _status, _group) {
        const active = value !== 0x00;
        const inactiveDeck = this.deck2 ? 4 : 2;
        const activeDeck = this.deck2 ? 2 : 4;
        const isActive = deck => (deck === activeDeck) || !OnlyActiveDeckEffect;

        if (NS4FX.shift && !OnlyActiveDeckEffect && value == 0x02) {
            GlobalDecks[activeDeck - 1].effectsEnabled = !GlobalDecks[activeDeck - 1].effectsEnabled;
            return;
        }

        if (!NS4FX.shift) {
            console.warn(`[EFFECT SWITCH] Right switch: active=${active}, inactiveDeck=${inactiveDeck}, activeDeck=${activeDeck}`);
            this.setEffectUnitsForChannel(inactiveDeck, isActive(inactiveDeck) && active && GlobalDecks[inactiveDeck - 1].effectsEnabled);
            this.setEffectUnitsForChannel(activeDeck, isActive(activeDeck) && active && GlobalDecks[activeDeck - 1].effectsEnabled);
        }
    };

    this.updateEffectOnDeckSwitch = function(leftSide) {
        if (!OnlyActiveDeckEffect) {
            return;
        }

        console.warn(`[EFFECT SWITCH] Updating effect on deck switch for ${leftSide ? 'left' : 'right'} side.`);
        let active;
        if (leftSide) {
            active = this.switch_active_left ? 0x01 : 0x00;
            this.leftSwitch(0, 0, active, 0, 0);
        } else {
            // var func = this.rightSwitch;
            active = this.switch_active_right ? 0x01 : 0x00;
            this.rightSwitch(0, 0, active, 0, 0);
        }
    };


    // Find an active deck
    this.lastPressedTime = 0;
    this.activeDeck = null;

    this.FindActiveDeck = function() {
        // Find the sync leader by checking each deck
        for (let i = 1; i <= 4; i++) {
            if (engine.getValue(`[Channel${i}]`, "sync_leader")) {
                const tmpDeckGroup = `[Channel${i}]`;
                return GlobalDecks[i - 1]; // Found it, stop looking
            }
        }

        if (!self.activeDeck) {           
            // Fallback: if no sync leader, target the active deck on the left side.
            // and if no deck on the left side is active, fall back to the right side.
            var deck_sequence = [1, 3, 2, 4];
            
            for (let i = 0; i < deck_sequence.length; i++) {
                const tmpDeckGroup = `[Channel${deck_sequence[i]}]`;
                if (engine.getValue(tmpDeckGroup, "track_loaded")) {
                    return GlobalDecks[deck_sequence[i] - 1];
                }
            }       
        }
        NS4FX.dbg(`[BUTTON][BPM Tap] No active deck found. Returning null.`);
        return null;
    };

    this.bpmTap = new GenericButton({
        deckNumber: 0,
        buttonType: "bpmTap",

        ledMidiChan:        LED_tap_button_midi_chan,
        ledMidiNote:        LED_tap_button_midi_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            this.SetLED(false);
            if (self.lastPressedTime == 0) {
                console.warn("[BUTTON][BPM Tap] Button pressed at " + new Date().toISOString());
                self.activeDeck = self.FindActiveDeck();
                GlobalDecks[0].delayedTasks.addDelayedTask(() => {
                    // console.warn("[BUTTON][BPM Tap] Delayed task executed. Tasks length: " + GlobalDecks[0].delayedTasks.tasks.length);
                    if (GlobalDecks[0].delayedTasks.tasks.length == 1) {
                        this.SetLED(LED_OFF);
                    }
                }, 2000);
            } else {
                var diff = Date.now() - self.lastPressedTime;
                const fxUnit = self;
                GlobalDecks[0].delayedTasks.addDelayedTask(() => {
                    // console.warn("[BUTTON][BPM Tap] Delayed task executed. Tasks length: " + GlobalDecks[0].delayedTasks.tasks.length);
                    if (GlobalDecks[0].delayedTasks.tasks.length == 1) {
                        this.SetLED(LED_OFF);
                    }
                }, 2000);

                console.warn("[BUTTON][BPM Tap] Button pressed after " + diff + " ms, (~" + 60000 / diff + " BPM)");

                if (!self.activeDeck || diff > 2000) { // Don't look for new active deck if the tap is within 2 seconds
                    self.activeDeck = self.FindActiveDeck();
                }
            }
            self.lastPressedTime = Date.now();

            if (!self.activeDeck) {
                console.warn("[BUTTON][BPM Tap] No active deck found.");
                return;
            } else {
                console.warn("[BUTTON][BPM Tap] Using active deck " + self.activeDeck.number);
                const deckGroup = `[Channel${self.activeDeck.number}]`;
                engine.setValue(deckGroup, "bpm_tap", 1);
                this.SetLED(true);
            }
        },

        keyUpAction: function() {
            if (self.activeDeck) {
                this.SetLED(false);
            }
        },

        buttonPressShiftAction: function() {
            if (self.lastPressedTime > 0 && self.activeDeck) {
                console.warn("[BUTTON][BPM Tap] Undoing beat adjustment for " + self.activeDeck.number);
                engine.setValue(`[Channel${self.activeDeck.number}]`, "beats_undo_adjustment", 1);

                this.SetLED(LED_ON);

                self.activeDeck.delayedTasks.addDelayedTask(() => {
                    this.SetLED(LED_OFF);
                }, 50);
                self.activeDeck.delayedTasks.addDelayedTask(() => {
                    this.SetLED(LED_ON);
                }, 100);
                self.activeDeck.delayedTasks.addDelayedTask(() => {
                    this.SetLED(LED_OFF);
                }, 150);
            } else {
                console.warn("[BUTTON][BPM Tap] Cannot undo beat adjustment without an active deck or previous tap.");
                return;
                
            }
        }
    });

/*
    this.bpmTap = new components.Button({
        shifted: false,
        shift: function() {
            this.shifted = true;
        },
        unshift: function() {
            this.shifted = false;
        },
        input: function(_channel, _control, value, status, _group) {
            NS4FX.dbg(`bpmTap input. value: ${value}, status: ${status.toString(16)}, shifted: ${this.shifted}`);
            // Only act on button press (value=0x7F) OR only on one of the two MIDI messages (status=0x98)
            // to avoid the action being triggered twice by the single physical button.
            if (value !== ButtonPressed || status !== 0x98) {
                return;
            }

            let deckGroup = null;

            // Find the sync leader by checking each deck
            for (let i = 1; i <= 4; i++) {
                if (engine.getValue(`[Channel${i}]`, "sync_leader")) {
                    deckGroup = `[Channel${i}]`;
                    NS4FX.dbg(`bpmTap target: sync leader ${deckGroup}`);
                    break; // Found it, stop looking
                }
            }

            // If no sync leader was found, use a fallback
            if (!deckGroup) {
                // Fallback: if no sync leader, target the active deck on the left side.
                const deckNumber = self.deck1 ? 1 : 3;
                deckGroup = `[Channel${deckNumber}]`;
                NS4FX.dbg(`bpmTap target: no sync leader, falling back to ${deckGroup}`);
            }

            if (deckGroup) {
                if (this.shifted) {
                    NS4FX.dbg(`bpmTap shifted action: undoing beat adjustment for ${deckGroup}`);
                    // Shift + Tap: Undo last BPM adjustment
                    engine.setValue(deckGroup, "beats_undo_adjustment", 1);
                } else {
                    NS4FX.dbg(`bpmTap unshifted action: tapping bpm for ${deckGroup}`);
                    // Tap: Tap BPM
                    engine.setValue(deckGroup, "bpm_tap", 1);
                }
            }
        }
    });*/
};

NS4FX.EffectUnit.prototype = new components.ComponentContainer();



/***************************/
/*
/*     DECK DEFINITION
/*
/***************************/
NS4FX.Deck = function(number, midi_chan) {
    NS4FX.dbg(`NS4FX.Deck constructor for deck ${number}`);
    const deck = this;
    this.number = number;
    this.midi_chan = midi_chan;
    this.active = (number === 1 || number === 2);
    const deckGroup = `[Channel${deck.number}]`; // Deck group based on deck number

    this.effectsEnabled = true;

    //const deck.delayedTasks = new DelayedTaskScheduler();
    deck.delayedTasks = new DelayedTaskScheduler();



    // If using stems, create state objects for each pad to track hold timers and states.
    // This is necessary for the hold-for-volume/effect functionality.
    /*if (useFadercutsAsStems) {
        this.stemPad1 = {timerId: null, isHeldForVolume: false};
        this.stemPad2 = {timerId: null, isHeldForVolume: false};
        this.stemPad3 = {timerId: null, isHeldForVolume: false};
        this.stemPad4 = {timerId: null, isHeldForVolume: false};
    }*/


    components.Deck.call(this, number);

    this.bpm = new components.Component({
        outKey: "bpm",
        output: function(value, _group, _control) {
            NS4FX.sendScreenBpmMidi(number, Math.round(value * 100));
        },
    });

    this.rate = new components.Component({
        outKey: "rate",
        output: function(value, _group, _control) {
            NS4FX.sendScreenPitchMidi(deck.number, value);
        },
    });

    this.rateRange = new components.Component({
        outKey: "rateRange",
        output: function(value) {
            // The display expects a "Note On" message on the deck's channel with note 0x0E.
            // The velocity is the pitch range percentage (e.g., 8 for 8%).
            // This was discovered by studying the Numark-NS6II-scripts.js file.
            // The 2-digit display can only show up to 99. We cap it here to prevent overflow.
            const valueToSend = Math.min(99, Math.round(value * 100));
            NS4FX.dbg(`Updating rateRange display for deck ${deck.number} to ${valueToSend}%`);
            midi.sendShortMsg(0x90 + deck.midi_chan, 0x0E, valueToSend);

            engine.softTakeover(this.group, "rate", true);
        }
    });

    this.duration = new components.Component({
        outKey: "duration",
        output: function(duration, _group, _control) {
            NS4FX.dbg(`Deck ${deck.number} track loaded/changed, duration=${duration}`);
            // update duration
            NS4FX.sendScreenDurationMidi(number, duration * 1000);

            // when the duration changes, we need to update the play position

            deck.position.trigger();
            // When a new track loads, the hotcue_enabled states can flicker, causing the LEDs to blink.
            // To prevent this, we disconnect the buttons, wait for the engine state to settle,
            // then reconnect and perform a manual update.
            if (deck.padmode_str === "hotcue") {
                deck.hotcues.forEachComponent(function(c) { c.disconnect(); });
            }

            /*engine.beginTimer(50, function() {
                if (deck.padmode_str === "hotcue") {
                    deck.hotcues.reconnectComponents();
                    deck.hotcue_buttons.updateLEDs();
                }
            }, true);*/
        },
    });

    this.position = new components.Component({
        outKey: "playposition",
        output: function(playposition, _group, _control) {
            // the controller appears to expect a value in the range of 0-52
            // representing the position of the track. Here we send a message to the
            // controller to update the position display with our current position.
            let pos = Math.round(playposition * 52);
            if (pos < 0) {
                pos = 0;
            }
            midi.sendShortMsg(0xB0 | midi_chan, 0x3F, pos);

            // get the current duration
            const duration = deck.duration.outGetValue();

            // update the time display
            const time = NS4FX.timeMs(number, playposition, duration);
            NS4FX.sendScreenTimeMidi(number, time);

            // update the spinner (range 64-115, 52 values)
            // // the visual spinner in the mixxx interface takes 1.8 seconds to loop
            // (60 seconds/min divided by 33 1/3 revolutions per min)
            const period = 60 / (33 + 1 / 3);
            const midiResolution = 52; // the controller expects a value range of 64-115
            const timeElapsed = duration * playposition;
            let spinner = Math.round(timeElapsed % period * (midiResolution / period));
            if (spinner < 0) {
                spinner += 115;
            } else {
                spinner += 64;
            }

            midi.sendShortMsg(0xB0 | midi_chan, 0x06, spinner);
        },
    });

    this.orientation = new components.Button({
        midi: [0xB0 - 1 + midi_chan, 0x1E],
        input: function(_channel, _control, value, _status) {
            const desiredOrientation = [1, 0, 2][value];
            engine.setValue(this.group, "orientation", desiredOrientation);
        },
    });

    /************************
     *
     *   PLAYBACK BUTTONS
     *
     ***********************/
    // PLAY BUTTON
    this.play_button = new GenericButton({
        deckNumber: number,
        buttonType: "play",

        ledMidiChan:        LED_playback_buttons_midi_chan + midi_chan,
        ledMidiNote:        LED_play_button_note,
        ledMidiShiftNote:   LED_play_button_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        //buttonPressAction: function() {
        keyDownAction: function() {
            DebugPrintf(`[BUTTON] Play pressed. Handling play/pause for ${this.deckGroup}`);
            engine.setValue(this.deckGroup, "play", !engine.getValue(this.deckGroup, "play"));

            if (engine.getValue(this.deckGroup, "track_loaded")) {
                if (engine.getValue(this.deckGroup, "play")) {
                    NS4FX.decks[this.deckNumber].TrackPlayEvent();
                } else {
                    NS4FX.decks[this.deckNumber].TrackStopEvent();
                }
            }
        },

        buttonPressShiftAction: function() {
            DebugPrintf(`[BUTTON] Shift+Play pressed. Toggling slip_enabled for ${this.deckGroup}`);
            script.toggleControl(this.deckGroup, "slip_enabled");
        }
    });

    this.load_button = new GenericButton({
        deckNumber: number,
        buttonType: "load",

        buttonPressAction: function() {
            console.warn(`[BUTTON] Load on ${this.deckGroup}, Loading selected track`);
            engine.setValue(this.deckGroup, "LoadSelectedTrack", 1);
        },

        buttonPressShiftAction: function() {
            if (ShiftLoadEjects) {
                if (engine.getValue(this.deckGroup, "track_loaded")) {
                    console.warn(`[BUTTON] Shift Load on ${this.deckGroup}, Ejecting track`);
                    engine.setValue(this.deckGroup, "eject", 1);
                }
            } else {
                console.warn(`[BUTTON] Shift Load on ${this.deckGroup}, Loading and playing selected track`);
                engine.setValue(this.deckGroup, "LoadSelectedTrackAndPlay", 1);
            }
        },

        makeConnection: function() {
            this.connection = engine.makeConnection(this.deckGroup, "track_loaded", function(value) { 
                if (value)
                    deck.TrackLoadEvent();
                else
                    deck.TrackEjectEvent();
            }
        );
        }
    });
    this.load_button.makeConnection();

    this.cue_button = new GenericButton({
        deckNumber: number,
        buttonType: "cue",

        ledMidiChan:        LED_playback_buttons_midi_chan + midi_chan,
        ledMidiNote:        LED_cue_button_note,
        ledMidiShiftNote:   LED_cue_button_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyUpAction: function() {
            engine.setValue(this.deckGroup, "cue_default", 0);
        },

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "cue_default", 1);
        },

        buttonPressShiftAction: function() {
            DebugPrintf(`Shift+CUE on deck ${number}: returning to start of track.`);
            engine.setValue(this.deckGroup, "start", 1);
        }
    });

    this.sync_button = new GenericButton({
        deckNumber: number,
        buttonType: "sync",

        ledMidiChan:        LED_playback_buttons_midi_chan + midi_chan,
        ledMidiNote:        LED_sync_button_note,
        ledMidiShiftNote:   LED_sync_button_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        buttonPressAction: function() {
            engine.setValue(this.deckGroup, "beatsync", 1);
            this.ignoreAsync = true;
            const sync_enabled = engine.getValue(this.deckGroup, "sync_enabled");
            
            this.SetLED(true);
            this.SetShiftLED(true);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(false);
                this.SetShiftLED(false);
                this.ignoreAsync = false;
            }, 100);
            if (sync_enabled) {
                deck.delayedTasks.addDelayedTask(() => {
                    this.SetLED(LED_DIM);
                    this.SetShiftLED(LED_DIM);
                }, 120);
                deck.delayedTasks.addDelayedTask(() => {
                    this.SetLED(sync_enabled);
                    this.SetShiftLED(sync_enabled);
                }, 150);
            }

        },

        buttonHoldAction: function() {
            script.toggleControl(this.deckGroup, "sync_enabled", 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        buttonPressShiftAction: function() {
            script.toggleControl(this.deckGroup, "quantize", 1);
            this.ignoreAsync = true;
            const sync_enabled = engine.getValue(this.deckGroup, "sync_enabled");

            this.SetLED(true);
            this.SetShiftLED(true);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(false);
                this.SetShiftLED(false);
            }, 50);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(true);
                this.SetShiftLED(true);
            }, 100);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(sync_enabled);
                this.SetShiftLED(sync_enabled);
                this.ignoreAsync = false;
            }, 150);
        },

        makeConnection: function() {
            // Make connection for asynchronous updates from the engine
            const btn = this;
            this.connection = engine.makeConnection(this.deckGroup, `sync_enabled`, function(value) {btn.asyncUpdate(value)});
        },

        asyncUpdate: function(value) {
        // Process async update from the engine
            if (!this.ignoreAsync) {
                console.warn(`[AsyncUpdate][Sync][${this.deckGroup}] Sync enabled: ${value}`)
                this.SetLED(Boolean(value)); // Update LED based on async mute state
                this.SetShiftLED(Boolean(value)); // Update shift LED based on async mute state
            } else {
                console.warn(`[AsyncUpdate][Sync][${this.deckGroup}] Ignored async update: ${value}`);
            }
            
        }
    });
    this.sync_button.makeConnection();

    this.pfl_button = new GenericButton({
        deckNumber: number,
        buttonType: "pfl",

        ledMidiChan:        LED_playback_buttons_midi_chan + midi_chan,
        ledMidiNote:        LED_pfl_button_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        longPressTime: 1,

        //keyDownAction: function() {
        buttonPressAction: function() {
            console.warn(`[KeyDown][PFL][${this.deckGroup}] Button pressed`);
            script.toggleControl(this.deckGroup, "pfl");
        },

        keyUpAction: function() {
            this.LedBlinkEnable(false);
            this.connection.trigger();
        },

        buttonHoldAction : function() {
            this.LedBlinkSetPeriod(2);
            this.LedBlinkEnable(true);
            /*for (let i = 0; i < NS4FX.decks.length; i++) {
                if (NS4FX.decks[i].number !== deck.number) {
                    const deckGroup = `[Channel${NS4FX.decks[i].number}]`; // Deck group based on deck number
                    engine.setValue(deckGroup, "pfl", 0);
                }
            }
            this.ignoreAsync = true;
            engine.setValue(this.deckGroup, "pfl", 1);
            this.SetLED(true);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(LED_OFF);
            }, 50);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(false);
            }, 100);

            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(true);
                this.ignoreAsync = false;
            }, 150);/*/
        },

        setEngineState: function(value) {
            engine.setValue(this.deckGroup, "pfl", value);
        },

        makeConnection: function() {
            // Make connection for asynchronous updates from the engine
            const btn = this;
            this.connection = engine.makeConnection(this.deckGroup, `pfl`, function(value) {btn.asyncUpdate(value)});
        },

        asyncUpdate: function(value) {
        // Process async update from the engine
            if (!this.ignoreAsync) {
                console.warn(`[AsyncUpdate][PFL][${this.deckGroup}] Async update: ${value}`);
                this.SetLED(Boolean(value)); // Update LED based on async mute state
            } else {
                console.warn(`[AsyncUpdate][Sync][${this.deckGroup}] Ignored async update: ${value}`);
            }
        }        
    });
    this.pfl_button.makeConnection();
    this.pfl_button.connection.trigger();

    /************************
     *
     *   MULTIPAD BUTTONS
     *
     ***********************/
    // The genral idea is that ever "page"/mode of pads will have it's buttons defined all the time and
    // when mode is changed currently used pads will be disconnected and other set will be enabled
    // if this was C/C++ I'd just change pointer to another page but unfortunately JS does not have pointers

    this.emptyStubButtons = [];
    for (let i = 0; i < 8; i++) {
        this.emptyStubButtons[i] = new GenericButton({});
    }

    this.active_pad_mode = "";
    this.active_pad_buttons = this.emptyStubButtons;
    //#####################################################
    // 1) Empty declarations that will be filled later
    this.hotcue_mode_button = null; // note: hotcue and pitchplay button is the same object
    this.autoloop_mode_button = null; // same goes for autoloop and all the other mode buttons
    this.fader_cuts_mode_button = null;
    this.sample_mode_button = null;

    // Transport pads are kind of exception because they will be used as part of other "pages"
    this.transport_pads = [];
    this.stutter_button = null;
    this.restart_button = null; // I have no idea how to name it better
    this.rewind_button = null;
    this.forward_button = null;

    // "PitchPlay buttons" by default are mapped as 2nd page of hotcues because pitch play will (probalby)
    // never get implemented you can use them for less important markers, the ones you don't really intend
    // to jump to but need them as phrase markers or anything else you're less likely to use while playing
    this.hotcue_pads_1_4 = [];
    this.hotcue_pads_5_8 = [];
    this.hotcue_pads_9_12 = [];
    this.hotcue_pads_13_16 = [];

    this.hotcue_pads = [];
    this.hotcue_pads_page_2 = []; // the extended/"PitchPlay" page

    this.autoloop_pads = [];
    this.roll_pads = [];
    this.beatgrid_adjust_pads = []; // mapped instead of roll pads allowing to adjust the beatgrid while performing

    this.stem_pads = [];
    this.faderCuts_pads = [];
    this.slicer_pads = [];

    this.sampler_pads = [];
    this.scrachBanks_pads = [];

    //#####################################################
    // 2) Pad buttons definitions
    // 2.1) Transport buttons
    this.stutter_button = new GenericButton({
        deckNumber: number,
        buttonType: "transport",
        buttonNumber: 1 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_5_button_note, // pad button 1 thus +0
        ledMidiShiftNote: LED_pad_5_shift_note, // shift note for stutter button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "cue_gotoandplay", 1);

            if (engine.getValue(this.deckGroup, "track_loaded")) {
                if (engine.getValue(this.deckGroup, "play")) {
                    NS4FX.decks[number].TrackPlayEvent();
                }
            }
            this.SetLED(true);
        },

        keyUpAction: function() {
           this.SetLED(false);
        }
    });

    this.restart_button = new GenericButton({
        deckNumber: number,
        buttonType: "transport",
        buttonNumber: 2 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_6_button_note, // pad button 2 thus +1
        ledMidiShiftNote: LED_pad_6_shift_note, // shift note for restart button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "start", 1);
           this.SetLED(true);
        },

        keyUpAction: function() {
           this.SetLED(false);
        }
    });

    this.rewind_button = new GenericButton({
        deckNumber: number,
        buttonType: "transport",
        buttonNumber: 3 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_7_button_note, // pad button 3 thus +2
        ledMidiShiftNote: LED_pad_7_shift_note, // shift note for rewind button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "back", 1);
            this.SetLED(true);
        },

        keyUpAction: function() {
            engine.setValue(this.deckGroup, "back", 0);
            this.SetLED(false);
        }
    });

    this.forward_button = new GenericButton({
        deckNumber: number,
        buttonType: "transport",
        buttonNumber: 4 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_8_button_note, // pad button 4 thus +3
        ledMidiShiftNote: LED_pad_8_shift_note, // shift note for forward button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "fwd", 1);
            this.SetLED(true);
        },

        keyUpAction: function() {
            engine.setValue(this.deckGroup, "fwd", 0);
            this.SetLED(false);
        }
    });

    this.transport_pads = [this.stutter_button, this.restart_button, this.rewind_button, this.forward_button];

    // 2.2) hotcue pad buttons
    // First some helper functions to decrease amount of spagetti code
    this.HotcueButtonDown = function(button) {
        var buttonNumber = button.buttonNumber;
        var page2 = false;
        if (button.buttonType == "hotcue_page_2") {
            buttonNumber += 8;
            page2 = true;
        }

        if (engine.getValue(button.deckGroup, `hotcue_${buttonNumber}_status`) == 0) {
            button.ignoreAsync = true;
            button.doLedSequence = true;
            deck.delayedTasks.addDelayedTask(() => {
                button.SetLED(false);
                button.SetShiftLED(false);
            }, 100);
            deck.delayedTasks.addDelayedTask(() => {
                button.SetLED(true);
                button.SetShiftLED(true);
            }, 200);
            deck.delayedTasks.addDelayedTask(() => {
                button.ignoreAsync = false;
                button.doLedSequence = false;
                deck.UpdateHotcueLed(page2);
            }, 220);
        }
        button.SetLED(LED_ON);
        button.SetShiftLED(LED_ON);
        engine.setValue(button.deckGroup, `hotcue_${buttonNumber}_activate`, 1);
    }

    this.HotcueButtonUp = function(button) {
        var buttonNumber = button.buttonNumber;
        var page2 = false;
        if (button.buttonType == "hotcue_page_2") {
            buttonNumber += 8;
            page2 = true;
        }

        engine.setValue(button.deckGroup, `hotcue_${buttonNumber}_activate`, 0);

        if (engine.getValue(button.deckGroup, "play")) {
            deck.UpdateHotcueLed(page2); // Restore the correct page's LED state
        }
    }

    this.HotcueClear = function(button) {
        var buttonNumber = button.buttonNumber;
        if (button.buttonType == "hotcue_page_2") {
            buttonNumber += 8;
        }

        console.warn(`HotcueClear for hotcue ${buttonNumber} on deck ${button.deckGroup}`);
        if (engine.getValue(button.deckGroup, `hotcue_${buttonNumber}_status`) != 0) {
            // This is counter intuitive to set LED to ON when clearing a hotcue
            // but this is only momentary because it's going to get cleared when engine
            // confirms the hotcue has been cleared (case 0 in HotcueAsyncUpdate)
            // We set it to ON here to give immediate visual feedback to the user
            // the button was pressed.
            button.SetLED(LED_ON); 
            button.SetShiftLED(LED_ON); 
            button.doLedSequence = true;
            engine.setValue(button.deckGroup, `hotcue_${buttonNumber}_clear`, 1);
        }
    }

    // This function handles asynchronous updates for hotcue buttons comming from the engine
    this.HotcueAsyncUpdate = function(value, button) {
        var buttonNumber = button.buttonNumber;
        if (button.buttonType == "hotcue_page_2") {
            buttonNumber += 8;
        }


        console.warn(`HotcueAsyncUpdate for hotcue ${buttonNumber} on deck ${button.deckGroup} with value ${value}`);
        switch (value) {
            case 0: // Hotcue cleared
                console.warn(`HotcueAsyncUpdate for hotcue ${buttonNumber} on deck ${button.deckGroup} with value ${value}`);
                if (button.doLedSequence) {
                    deck.delayedTasks.addDelayedTask(() => {
                        button.SetLED(LED_DIM);
                        button.SetShiftLED(LED_DIM);
                    }, 100);
                    deck.delayedTasks.addDelayedTask(() => {
                        button.SetLED(LED_OFF);
                        button.SetShiftLED(LED_OFF);
                        button.doLedSequence = false;
                    }, 200);

                    // Again, counter intuitive to set LED to ON when clearing a hotcue
                    // but this is only momentary as a part of "animation" going from ON->DIM->OFF
                    // above deck.delayedTasks will handle the DIM->OFF transition

                    // Overcomplicated just to make some dumb LED animation? Why yes, indeed
                    button.SetLED(LED_ON);
                    button.SetShiftLED(LED_ON);
                } else {
                    button.SetLED(LED_OFF);
                    button.SetShiftLED(LED_OFF);
                }
                break;
            case 1: // Hotcue activated
                console.warn(`[HOTCUE ENGINE] Activating hotcue ${buttonNumber} on deck ${button.deckGroup}`);

                console.warn(`[HOTCUE ENGINE] ${button.ignoreAsync}`);
                if (!button.ignoreAsync) {
                    // A little hacky way to allow for LED animation on hotcue creation to complete
                    button.SetLED(true);
                    button.SetShiftLED(true);
                }
                break;
            case 2: // Loop activated or previewing in progress
                button.SetLED(LED_ON);
                button.SetShiftLED(LED_ON);
                break;
        }
    }

    // Do the same 4 times for 1-4, 5-8, 9-12, 13-16, why? because transport pads exist-
    for (let i = 0; i < 4; i++) {
        this.hotcue_pads_1_4[i] = new GenericButton({
            deckNumber: number,
            buttonType: "hotcue",
            buttonNumber: i + 1,

            ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // pad button 1-4
            ledMidiShiftNote: LED_pad_1_shift_note + i, // shift note for hotcue pad 1-4

            ledOnValue: LED_DIM,
            ledOffValue: LED_OFF,

            keyDownAction: function() {
                deck.HotcueButtonDown(this);
            },

            keyUpAction: function() {
                deck.HotcueButtonUp(this);
            },

            keyDownShiftAction: function() {
                deck.HotcueClear(this);
            },

            makeConnection: function() {
                // Make connection for asynchronous updates from the engine
                const btn = this;
                this.connection = engine.makeConnection(this.deckGroup, `hotcue_${this.buttonNumber}_status`, function(value) {btn.asyncUpdate(value)});
            },

            asyncUpdate: function(value) {//, group, control) {
                // Process async update from the engine
                if (!this.ignoreAsync) {
                    console.warn(`[AsyncUpdate][Hotcue][${this.deckGroup}] Hotcue ${this.buttonNumber} value: ${value}`);
                    deck.HotcueAsyncUpdate(value, this);
                }
            },
        });
        this.hotcue_pads_1_4[i].makeConnection();
    }



    for (let i = 0; i < 4; i++) {
        this.hotcue_pads_5_8[i] = new GenericButton({
            deckNumber: number,
            buttonType: "hotcue",
            buttonNumber: i + 1 + 4,

            ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
            ledMidiNote: LED_pad_5_button_note + i, // note that i value is between 5-8
            ledMidiShiftNote: LED_pad_5_shift_note + i, // shift note for hotcue pad 5-8

            ledOnValue: LED_DIM,
            ledOffValue: LED_OFF,

            keyDownAction: function() {
                deck.HotcueButtonDown(this);
            },

            keyUpAction: function() {
                deck.HotcueButtonUp(this);
            },

            keyDownShiftAction: function() {
                deck.HotcueClear(this);
            },

            makeConnection: function() {
                // Make connection for asynchronous updates from the engine
                const btn = this;
                this.connection = engine.makeConnection(this.deckGroup, `hotcue_${this.buttonNumber}_status`, function(value) {btn.asyncUpdate(value)});
            },

            asyncUpdate: function(value) {//, group, control) {
                // Process async update from the engine
                if (!this.ignoreAsync) {
                    console.warn(`[AsyncUpdate][Hotcue][${this.deckGroup}] Hotcue ${this.buttonNumber} value: ${value}`);
                    deck.HotcueAsyncUpdate(value, this);
                }
            },
        });
        this.hotcue_pads_5_8[i].makeConnection();
    }

    for (let i = 0; i < 4; i++) {
        this.hotcue_pads_9_12[i] = new GenericButton({
            deckNumber: number,
            buttonType: "hotcue_page_2",
            buttonNumber: i + 1,

            ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // note that i value is between 5-8
            ledMidiShiftNote: LED_pad_1_shift_note + i, // shift note for hotcue pad 5-8

            ledOnValue: LED_DIM,
            ledOffValue: LED_OFF,

            keyDownAction: function() {
                deck.HotcueButtonDown(this);
            },

            keyUpAction: function() {
                deck.HotcueButtonUp(this);
            },

            keyDownShiftAction: function() {
                deck.HotcueClear(this);
            },

            makeConnection: function() {
                // Make connection for asynchronous updates from the engine
                const btn = this;
                this.connection = engine.makeConnection(this.deckGroup, `hotcue_${this.buttonNumber + 8}_status`, function(value) {btn.asyncUpdate(value)});
            },

            asyncUpdate: function(value) {//, group, control) {
                // Process async update from the engine
                if (!this.ignoreAsync) {
                    console.warn(`[AsyncUpdate][Hotcue][${this.deckGroup}] Hotcue ${this.buttonNumber + 8} value: ${value}`);
                    deck.HotcueAsyncUpdate(value, this);
                }
            },
        });
        this.hotcue_pads_9_12[i].makeConnection();
    }

    for (let i = 0; i < 4; i++) {
        this.hotcue_pads_13_16[i] = new GenericButton({
            deckNumber: number,
            buttonType: "hotcue_page_2",
            buttonNumber: i + 1 + 4,

            ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
            ledMidiNote: LED_pad_5_button_note + i, // note that i value is between 5-8
            ledMidiShiftNote: LED_pad_5_shift_note + i, // shift note for hotcue pad 13-16

            ledOnValue: LED_DIM,
            ledOffValue: LED_OFF,

            keyDownAction: function() {
                deck.HotcueButtonDown(this);
            },

            keyUpAction: function() {
                deck.HotcueButtonUp(this);
            },

            keyDownShiftAction: function() {
                deck.HotcueClear(this);
            },

            makeConnection: function() {
                // Make connection for asynchronous updates from the engine
                console.warn(`Making connection for hotcue ${this.buttonNumber + 8} on deck ${this.deckGroup}`);
                const btn = this;
                this.connection = engine.makeConnection(this.deckGroup, `hotcue_${this.buttonNumber + 8}_status`, function(value) {btn.asyncUpdate(value)});
            },

            asyncUpdate: function(value) {
                // Process async update from the engine
                if (!this.ignoreAsync) {
                    console.warn(`[AsyncUpdate][Hotcue][${this.deckGroup}] Hotcue ${this.buttonNumber + 8} value: ${value}`);
                    deck.HotcueAsyncUpdate(value, this);
                }
            },
        });
        this.hotcue_pads_13_16[i].makeConnection();
    }

    // group them into 1 complete page of buttons that can be swapped as a whole
    if (useAdditionalHotcues) {
        for (let i = 0; i < 4; i++) {
            this.hotcue_pads.push(this.hotcue_pads_1_4[i]);
        }
        for (let i = 0; i < 4; i++) {
            this.hotcue_pads.push(this.hotcue_pads_5_8[i]);
        }
    } else {
        for (let i = 0; i < 4; i++) {
            this.hotcue_pads.push(this.hotcue_pads_1_4[i]);
        }

        this.hotcue_pads.push(this.stutter_button);
        this.hotcue_pads.push(this.restart_button);
        this.hotcue_pads.push(this.rewind_button);
        this.hotcue_pads.push(this.forward_button);
    }

    // do the same for 2nd page regardless of whether it's used or not
    // it's not embedded system so I don't have to save memory
    if (useAdditionalHotcues) {
        for (let i = 0; i < 4; i++) {
            this.hotcue_pads_page_2.push(this.hotcue_pads_9_12[i]);
        }
        for (let i = 0; i < 4; i++) {
            this.hotcue_pads_page_2.push(this.hotcue_pads_13_16[i]);
        }
    } else {
        for (let i = 0; i < 4; i++) {
            this.hotcue_pads_page_2.push(this.hotcue_pads_9_12[i]);
        }

        this.hotcue_pads_page_2.push(this.stutter_button);
        this.hotcue_pads_page_2.push(this.restart_button);
        this.hotcue_pads_page_2.push(this.rewind_button);
        this.hotcue_pads_page_2.push(this.forward_button);
    }

    // 2.3.1) Autoloop page
    // Autoloop has 4 functional buttons and a set of transport pads
    for (let i = 0; i < 4; i++) {
        this.autoloop_pads.push(new GenericButton({
            deckNumber: number,
            buttonType: "autoloop",
            buttonNumber: 1 + i,

            ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // 2nd row of pads so 1-4

            ledOnValue: LED_ON,
            ledOffValue: LED_DIM,

            keyDownAction: function() {
                const loop_length = Math.pow(2, this.buttonNumber)
                const currentLoopLength = engine.getValue(deckGroup, "beatloop_size");
                const isLoopActive = engine.getValue(deckGroup, "loop_enabled"); // Check if the loop is active and the length matches

                if (!isLoopActive || currentLoopLength !== loop_length) {
                    // If no loop is active or the length changes, set the new length and activate the loop
                    engine.setValue(deckGroup, "beatloop_size", loop_length);
                    if (!isLoopActive) {
                        deck.LoopSetupAndEnable();
                    } else {
                        engine.setValue(deckGroup, "loop_enabled", 1); // Activate the loop
                    }
                } else {
                    engine.setValue(deckGroup, "loop_enabled", 0);
                }
            },

            makeConnection: function() {
                // Make connection for asynchronous updates from the engine
                const btn = this;
                this.connection = engine.makeConnection(this.deckGroup, `beatloop_size`, function(value) {btn.asyncUpdate(value)});
            },

            asyncUpdate: function(value) {//, group, control) {
                // Process async update from the engine
                if (!this.ignoreAsync) {
                    console.warn(`[AsyncUpdate][Loop][${this.deckGroup}] Loop size: ${value}`);
                    deck.UpdateLoopLed();
                }
            }

        }));

        this.autoloop_pads[i].loop_length = Math.pow(2, this.autoloop_pads[i].buttonNumber); // Set the loop length for each button (2, 4, 8, 16 beats)
        this.autoloop_pads[i].makeConnection();
    }

    this.autoloop_pads.push(this.stutter_button);
    this.autoloop_pads.push(this.restart_button);
    this.autoloop_pads.push(this.rewind_button);
    this.autoloop_pads.push(this.forward_button);

    // 2.3.2) Roll page
    for (let i = 0; i < 4; i++) {
        this.roll_pads.push(new GenericButton({
            deckNumber: number,
            buttonType: "roll",
            buttonNumber: i + 1,

            ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // 2nd row of pads so 1-4
            ledMidiShiftNote: LED_pad_1_shift_note + i,

            ledOnValue: LED_ON,
            ledOffValue: LED_DIM,

            keyDownAction: function() {
                const rollDurationString = Math.pow(2, this.buttonNumber - 1) * rollBeatRange;
                engine.setValue(this.deckGroup, `beatlooproll_${rollDurationString}_activate`, 1); // Activate roll mode for the deck
                this.SetLED(true);
                this.SetShiftLED(false);
            },

            keyUpAction: function() {
                const rollDurationString = Math.pow(2, this.buttonNumber - 1) * rollBeatRange;
                engine.setValue(this.deckGroup, `beatlooproll_${rollDurationString}_activate`, 0); // Deactivate roll mode for the deck
                this.SetLED(false);
                this.SetShiftLED(false);
            },

            keyDownShiftAction: function() {
                const rollDurationString = Math.pow(2, this.buttonNumber - 1) * rollBeatRange;
                engine.setValue(this.deckGroup, `beatlooproll_r${rollDurationString}_activate`, 1); // Activate roll mode for the deck
                this.SetLED(true);
                this.SetShiftLED(true);
            },

            keyUpShiftAction: function() {
                const rollDurationString = Math.pow(2, this.buttonNumber - 1) * rollBeatRange;
                engine.setValue(this.deckGroup, `beatlooproll_${rollDurationString}_activate`, 0); // Deactivate roll mode for the deck
                this.SetLED(false);
                this.SetShiftLED(false);
            }
        }));
    }
    this.roll_pads.push(this.stutter_button);
    this.roll_pads.push(this.restart_button);
    this.roll_pads.push(this.rewind_button);
    this.roll_pads.push(this.forward_button);

    // 2.3.3) Beatgrid adjust page
    // Button 1: 
    //   Normal:    Move beatgrid to a earlier position.
    //   Shift:     Move beatgrid to an later position.
    //
    // Button 2: 
    //   Normal:    Adjust the average BPM up by -0.01
    //   Shift:     Adjust the average BPM down by +0.01
    //
    // Button 3: 
    //   Normal:    Adjust beatgrid so closest beat is aligned with the current playposition. 
    //   Shift:     Move beatgrid by exactly half a beat.
    //
    // Button 4: 
    //   Normal:    Scale the BPM by 1/2. 
    //   Shift:     Scale the BPM by 2. 
    //
    // This is INSANELY usefull when preparing tracks for sets becasue 1/3 of the time beatgrid is misaligned
    // unfortunately there's no easy way to represent it so you'll have to memorise it

    this.beatgrid_adjust_bpm = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 1,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_pad_1_button_note, // 2nd row of pads so 1-4
        ledMidiShiftNote: LED_pad_1_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, `beats_adjust_slower`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(false);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, `beats_adjust_faster`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });


    this.beatgrid_move_position = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 2,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_pad_2_button_note, // 2nd row of pads so 1-4
        ledMidiShiftNote: LED_pad_2_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, `beats_translate_earlier`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(false);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, `beats_translate_later`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });

    this.beatgrid_adjust_position = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 3,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_pad_3_button_note, // 2nd row of pads so 1-4
        ledMidiShiftNote: LED_pad_3_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, `beats_translate_curpos`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(false);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, `beats_translate_half`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });

    this.beatgrid_scale_bpm = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 4,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_pad_4_button_note, // 2nd row of pads so 1-4
        ledMidiShiftNote: LED_pad_4_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, `beats_set_halve`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(false);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, `beats_set_double`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });    

    this.intro_button = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 1 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_5_button_note, // pad button 1 thus +0
        ledMidiShiftNote: LED_pad_5_shift_note, // shift note for stutter button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        buttonPressAction: function() {
            engine.setValue(this.deckGroup, "intro_end_activate", 1);
            this.SetLED(true);
        },

        buttonHoldAction: function() {
            engine.setValue(this.deckGroup, "intro_end_clear", 1);
            this.SetLED(true);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        buttonPressShiftAction: function() {
            engine.setValue(this.deckGroup, `intro_start_activate`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        buttonHoldShiftAction: function() {
            engine.setValue(this.deckGroup, `intro_start_clear`, 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });

    this.outro_button = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 2 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_6_button_note, // pad button 1 thus +0
        ledMidiShiftNote: LED_pad_6_shift_note, // shift note for stutter button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        buttonPressAction: function() {
            engine.setValue(this.deckGroup, "outro_start_activate", 1);
            this.SetLED(true);
        },

        buttonHoldAction: function() {
            engine.setValue(this.deckGroup, "outro_start_clear", 1);
            this.SetLED(true);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        buttonPressShiftAction: function() {
            engine.setValue(this.deckGroup, `outro_end_activate`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        buttonHoldShiftAction: function() {
            engine.setValue(this.deckGroup, `outro_end_clear`, 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });

    this.beatjump_backwards = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 3 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_7_button_note, // pad button 3 thus +2
        ledMidiShiftNote: LED_pad_7_shift_note, // shift note for rewind button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "beatjump_backward", 1);
            this.SetLED(true);
        },

        keyUpAction: function() {
            engine.setValue(this.deckGroup, "beatjump_backward", 0);
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, `beatjump_size_halve`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            engine.setValue(this.deckGroup, `beatjump_size_halve`, 0);
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });

    this.beatjump_forwards = new GenericButton({
        deckNumber: number,
        buttonType: "beatgrid",
        buttonNumber: 4 + 4,

        ledMidiChan: LED_pad_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_pad_8_button_note, // pad button 4 thus +3
        ledMidiShiftNote: LED_pad_8_shift_note, // shift note for forward button

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "beatjump_forward", 1);
            this.SetLED(true);
        },

        keyUpAction: function() {
            engine.setValue(this.deckGroup, "beatjump_forward", 0);
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, `beatjump_size_double`, 1); // Activate roll mode for the deck
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            engine.setValue(this.deckGroup, `beatjump_size_double`, 0);
            this.SetLED(false);
            this.SetShiftLED(false);
        }
    });

    this.beatgrid_adjust_pads.push(this.beatgrid_move_position);
    this.beatgrid_adjust_pads.push(this.beatgrid_adjust_bpm);
    this.beatgrid_adjust_pads.push(this.beatgrid_adjust_position);
    this.beatgrid_adjust_pads.push(this.beatgrid_scale_bpm);

    this.beatgrid_adjust_pads.push(this.intro_button);
    this.beatgrid_adjust_pads.push(this.outro_button);
    this.beatgrid_adjust_pads.push(this.beatjump_backwards);
    this.beatgrid_adjust_pads.push(this.beatjump_forwards);

    // 2.4) FaderCuts and Stems
    // This is where this gets interesting because in original mapping FaderCuts could be replaced by STEMs
    // while at the same time Slicer pads were not really implemented
    // The idea here is that when FaderCuts are remapped as STEMs, then Slicer mode is replaced with FaderCuts
    // So basicaly when useFadercutsAsStems is enabled then:
    // STEMs -> Fader Cuts
    // Fader Cuts -> Slicer
    // Slicer -> /dev/null
    // For now however let's just define Fader Cuts and STEM mode pads

    // Update: For now I have neither bandwidth nor need to implement Slicer mode (I don't really useit myself)
    // also I don't really understand it and this don't really know how to implement it

    // 2.4.1) FaderCuts
    // With how volume faders and timers are implemented in Mixxx FaderCuts don't really make any sense
    // basically it's impossible to change volume (or mute) fast enough to make it sound like a cut because of how the audio engine works
    // so instead of sharp periodic cuts it kind of bugs out and can't keep up if you want to switch fast enough
    // I will implement it anyway because some people might still (somehow) find it useful but tbh just use STEMs instead
    for (let i = 0; i < 4; i++) {
        this.faderCuts_pads.push(new GenericButton({
            deckNumber: number,
            buttonType: "fadercut",
            buttonNumber: i + 1,

            ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // 2nd row of pads so 1-4
            ledMidiShiftNote: LED_pad_1_shift_note + i,

            ledOnValue: LED_ON,
            ledOffValue: LED_DIM,

            keyDownAction: function() {
                const bpm = engine.getValue(this.deckGroup, "bpm"); // Get the BPM of the track
                const baseInterval = (60 / bpm) * 1000; // Calculate the duration of a

                // Speed based on button number (e.g., faster for higher numbers)
                const speedMultiplier = faderCutsBeatRange * Math.pow(2, this.buttonNumber - 1); // Calculate interval multiplier based on button number; // Button 1 = slow, Button 4 = fast
                const interval = baseInterval / speedMultiplier; // Adjust speed
                print(`BPM=${bpm}, Base Interval=${baseInterval}ms, Speed Multiplier=${speedMultiplier}, Final Interval=${interval}ms`);
                console.warn(`BPM=${bpm}, Base Interval=${baseInterval}ms, Speed Multiplier=${speedMultiplier}, Final Interval=${interval}ms`);
                this.startFaderCuts(this.deckGroup, interval); // Start cuts with calculated speed
                this.SetLED(true); // Turn on LED to indicate active state
            },

            keyUpAction: function() {
                this.stopFaderCuts(this.deckGroup); // Stop cuts when button is released
                this.SetLED(false); // Turn off LED
            }
        }));

        this.faderCuts_pads[i].startFaderCuts = function(deckGroup, interval) {
            let toggle = false;

            this.faderCutInterval = engine.beginTimer(interval, () => {
                toggle = !toggle;
                const newVolume = toggle ? 1 : 0; // Switch between full volume and silence
                print(`Toggle=${toggle}, New Volume=${newVolume}`);
                engine.setValue(deckGroup, "volume", newVolume);
            });
            print(`Timer started with interval ${interval}ms`);
        };

        this.faderCuts_pads[i].stopFaderCuts = function(deckGroup) {
            if (this.faderCutInterval) {
                engine.stopTimer(this.faderCutInterval);
                this.faderCutInterval = null;
                print(`Timer stopped for ${deckGroup}`);
            }

            engine.setValue(deckGroup, "volume", 1); // Reset volume to full when stopping
            print(`Resetting volume for ${deckGroup} to 1`);
        };
    }

    this.faderCuts_pads.push(this.stutter_button);
    this.faderCuts_pads.push(this.restart_button);
    this.faderCuts_pads.push(this.rewind_button);
    this.faderCuts_pads.push(this.forward_button);

    // 2.4.2) STEMs
    for (let i = 0; i < 4; i++) {
        console.warn(`Initializing STEM pad ${i}`);

        this.stem_pads.push(new GenericButton({
            deckNumber: number,
            buttonType: "stem",
            buttonNumber: 1 + i,

            longPressTime: 2, // 2 * 100ms = 200ms

            ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // 2nd row of pads so 1-4
            ledMidiShiftNote: LED_pad_1_shift_note + i,

            ledOnValue: LED_ON,
            ledOffValue: LED_DIM,

            buttonPressAction: function() {
                const stemNumber = this.buttonNumber; // Calculate stem number (1-4)
                const stemGroup = `[Channel${deck.number}_Stem${stemNumber}]`;
                const numStems = engine.getValue(`[Channel${deck.number}]`, "stem_count");

                if (stemNumber < 1 || stemNumber > numStems) {
                    console.warn(`Invalid stem number: ${stemNumber}`);
                    this.SetLED(LED_OFF);
                    this.SetShiftLED(LED_OFF);
                    return;
                }
                let isStemMuted = engine.getValue(stemGroup, "mute");
                engine.setValue(stemGroup, "mute", !isStemMuted); // Toggle mute state
                this.SetLED(Boolean(isStemMuted)); // inversed logic, when muted LED is on so we set it to "!(!isStemMuted)" = isStemMuted
                this.SetShiftLED(Boolean(isStemMuted));
            },

            buttonPressShiftAction: function() {
                const quickEffectGroup = `[QuickEffectRack1_[Channel${deck.number}_Stem${this.buttonNumber}]]`;
                const currentEffectState = engine.getValue(quickEffectGroup, "enabled");
                const indicatingLedValue = currentEffectState ? LED_OFF : LED_ON;
                
                engine.setValue(quickEffectGroup, "enabled", !currentEffectState);
                deck.transport_pads[this.buttonNumber - 1].SetShiftLED(!currentEffectState ? LED_OFF : LED_ON);
                deck.delayedTasks.addDelayedTask(() => {
                    deck.transport_pads[this.buttonNumber - 1].SetShiftLED(LED_DIM);
                }, 50);
                deck.delayedTasks.addDelayedTask(() => {
                    deck.transport_pads[this.buttonNumber - 1].SetShiftLED(currentEffectState ? LED_OFF : LED_ON);
                }, 100);
                deck.delayedTasks.addDelayedTask(() => {
                    deck.transport_pads[this.buttonNumber - 1].SetShiftLED(LED_DIM);
                }, 150);
                deck.delayedTasks.addDelayedTask(() => {
                    deck.transport_pads[this.buttonNumber - 1].SetShiftLED(currentEffectState ? LED_OFF : LED_ON);
                }, 200);
            },

            buttonHoldAction: function() {
                const stemNumber = this.buttonNumber; // Calculate stem number (1-4)
                const numStems = engine.getValue(`[Channel${deck.number}]`, "stem_count");

                if (stemNumber < 1 || stemNumber > numStems) {
                    console.warn(`Invalid stem number: ${stemNumber}`);
                    this.SetLED(LED_OFF);
                    this.SetShiftLED(LED_OFF);
                    return;
                }

                // Toggle stem volume control mode
                this.enableStemVolumeControl(true);
            },

            buttonHoldShiftAction: function() {
                this.buttonHoldAction();
            },

            keyUpAction: function() {
                const numStems = engine.getValue(`[Channel${deck.number}]`, "stem_count");
                const stemGroup = `[Channel${deck.number}_Stem${this.buttonNumber}]`;
                
                if (this.buttonNumber < 1 || this.buttonNumber > numStems) {
                    console.warn(`Invalid stem number: ${this.buttonNumber}`);
                    this.SetLED(LED_OFF);
                    this.SetShiftLED(LED_OFF);
                    return;
                } else {
                    let isStemMuted = engine.getValue(stemGroup, "mute");
                    this.SetLED(!Boolean(isStemMuted));
                    this.SetShiftLED(!Boolean(isStemMuted));
                }
                this.enableStemVolumeControl(false); // Disable stem volume control on release
            },

            keyUpShiftAction: function() {
                this.keyUpAction();
            },

            makeConnection: function() {
                // Make connection for asynchronous updates from the engine
                const btn = this;
                const stemGroup = `[Channel${deck.number}_Stem${btn.buttonNumber}]`;
                this.connection = engine.makeConnection(stemGroup, `mute`, function(value) {btn.asyncUpdate(value)});
            },

            asyncUpdate: function(value) {//, group, control) {
                // Process async update from the engine
                if (deck.active_pad_mode == "stem" && !this.ignoreAsync) {
                    const stemGroup = `[Channel${deck.number}_Stem${this.buttonNumber}]`;
                    console.warn(`[AsyncUpdate][Stem][${stemGroup}] Mute state: ${value}`);
                    this.SetLED(!Boolean(value)); // Update LED based on async mute state
                    this.SetShiftLED(!Boolean(value)); // Update shift LED based on async mute state
                }
            }
        }));
        this.stem_pads[i].makeConnection();

        if (this.stem_pads[i].buttonNumber === undefined) {
            console.warn(`STEM pad ${i} has no button number assigned`);
        }
        console.warn(`STEM ${this.stem_pads[i].buttonNumber}`);

        // We need to hold the state of whether stem volume control so that it can be used on effect knob turn events
        this.stem_pads[i].enableStemVolumeControl = function(enabled) {
            const stemGroup = `[Channel${deck.number}_Stem${this.buttonNumber}]`;
            const stemEffectGroup = `[QuickEffectRack1_[Channel${this.deckNumber}_Stem${this.buttonNumber}]_Effect1]`;

            if (!this.effectLedUpdateConnection) {
                this.effectLedUpdateConnection = engine.makeConnection(stemEffectGroup, `loaded_effect`, function(value) {NS4FX.effectUnit.updateEffectLedForStem(stemEffectGroup)});
            }
            this.LedBlinkSetPeriod(2); // Set LED blink period to 1 * 100ms
            this.LedBlinkEnable(enabled); // Enable or disable LED blinking to indicate volume control mode
            this.LedShiftBlinkEnable(enabled); // Enable or disable shift LED blinking to indicate volume control mode
            this.stemVolumeControlEnabled = enabled;
            if (enabled) {
                NS4FX.stemsHeldForVolumeControl.push(this);
                NS4FX.effectUnit.updateEffectLedForStem(stemEffectGroup);
            } else {
                NS4FX.stemsHeldForVolumeControl.splice(this);
                let isStemMuted = engine.getValue(stemGroup, "mute");
                this.SetLED(!Boolean(isStemMuted));
                this.SetShiftLED(!Boolean(isStemMuted));

                NS4FX.effectUnit.updateEffectButtons();
            }
        };

        this.stem_pads[i].updateEffectIndicatorLed = function() {
            const quickEffectGroup = `[QuickEffectRack1_[Channel${deck.number}_Stem${this.buttonNumber}]]`;
            const currentEffectState = engine.getValue(quickEffectGroup, "enabled");
            const indicatingLedValue = !currentEffectState ? LED_OFF : LED_ON;

            deck.transport_pads[this.buttonNumber - 1].SetShiftLED(indicatingLedValue);
        };
    }

    this.stem_pads.push(this.stutter_button);
    this.stem_pads.push(this.restart_button);
    this.stem_pads.push(this.rewind_button);
    this.stem_pads.push(this.forward_button);

    // 2.5) Sampler pads
    this.sampler_offset;
    if (number % 2 === 0) {
        this.sampler_offset = 4;
    } else {
        this.sampler_offset = 0;
    }

    for (let i = 0; i < 4; i++) {
        this.sampler_pads.push(new GenericButton({
            deckNumber: number,
            buttonType: "sampler",
            buttonNumber: 1 + i,

            longPressTime: 3, // 3 * 100ms = 300ms

            ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
            ledMidiNote: LED_pad_1_button_note + i, // 2nd row of pads so 1-4
            ledMidiShiftNote: LED_pad_1_shift_note + i,

            ledOnValue: LED_ON,
            ledOffValue: LED_DIM,

            keyDownAction: function() {
                const sampleNumber = this.buttonNumber + deck.sampler_offset; // Calculate the correct sample number based on deck and button index
                const samplerGroup = `[Sampler${sampleNumber}]`; // Group of the corresponding sampler
                const isTrackLoaded = engine.getValue(samplerGroup, "track_loaded"); // Check if a track is loaded
                console.warn(`Sample ${sampleNumber}, sampleGroup: ${samplerGroup}, isTrackLoaded: ${isTrackLoaded}`);

                if (isTrackLoaded) {
                    engine.setValue(samplerGroup, "start_play", 1); // Start playing the sample
                    this.SetLED(true); // Turn on LED to indicate sample is playing
                    this.SetShiftLED(true); // Turn on shift LED to indicate sample is playing
                } else {
                    engine.setValue(samplerGroup, "LoadSelectedTrack", 1);
                    this.SetLED(LED_ON); // Turn on LED to indicate sample is loaded
                    this.SetShiftLED(LED_ON);
                    
                    deck.delayedTasks.addDelayedTask(() => {
                        this.SetLED(LED_OFF);
                        this.SetShiftLED(LED_OFF);
                    }, 100);
                    deck.delayedTasks.addDelayedTask(() => {
                        this.SetLED(false);
                        this.SetShiftLED(false);
                    }, 200);
                }
            },

            buttonHoldAction: function() {
                const sampleNumber = this.buttonNumber + deck.sampler_offset; // Calculate the correct sample number based on deck and button index
                const samplerGroup = `[Sampler${sampleNumber}]`; // Group of the corresponding sampler
                const isTrackLoaded = engine.getValue(samplerGroup, "track_loaded"); // Check if a track is loaded
                const isTrackPlaying = engine.getValue(samplerGroup, "play"); // Check if the sample is currently playing

                if (isTrackLoaded && isTrackPlaying) {
                    engine.setValue(samplerGroup, "stop", 1); // Stop playing the sample
                    this.SetLED(false); // Turn off LED to indicate sample is stopped
                    this.SetShiftLED(false); // Turn off shift LED to indicate sample is stopped
                }
            },

            buttonPressShiftAction: function() {
                const sampleNumber = this.buttonNumber + deck.sampler_offset; // Calculate the correct sample number based on deck and button index
                const samplerGroup = `[Sampler${sampleNumber}]`; // Group of the corresponding sampler
                const isTrackLoaded = engine.getValue(samplerGroup, "track_loaded"); // Check if a track is loaded
                const isTrackPlaying = engine.getValue(samplerGroup, "play"); // Check if the sample is currently playing

                if (isTrackLoaded && isTrackPlaying) {
                    engine.setValue(samplerGroup, "stop", 1); // Stop playing the sample
                    this.SetLED(false); // Turn off LED to indicate sample is stopped
                    this.SetShiftLED(false); // Turn off shift LED to indicate sample is stopped
                }
            },

            buttonHoldShiftAction: function() {
                console.warn("Shift button held for sampler action");
                const sampleNumber = this.buttonNumber + deck.sampler_offset; // Calculate the correct sample number based on deck and button index
                const samplerGroup = `[Sampler${sampleNumber}]`; // Group of the corresponding sampler
                const isTrackLoaded = engine.getValue(samplerGroup, "track_loaded"); // Check if a track is loaded

                if (isTrackLoaded) {
                    engine.setValue(samplerGroup, "stop", 1); // Stop playing the sample
                    engine.setValue(samplerGroup, "eject", 1); // Unload the sample
                    this.SetLED(LED_ON); // Turn off LED to indicate sample is unloaded
                    this.SetShiftLED(LED_ON); // Turn off shift LED to indicate sample is unloaded

                    deck.delayedTasks.addDelayedTask(() => {
                        this.SetLED(LED_DIM);
                        this.SetShiftLED(LED_DIM);
                    }, 100);
                    deck.delayedTasks.addDelayedTask(() => {
                        this.SetLED(LED_OFF);
                        this.SetShiftLED(LED_OFF);
                    }, 200);
                }
            },
        }));
    }

    this.sampler_pads.push(this.stutter_button);
    this.sampler_pads.push(this.restart_button);
    this.sampler_pads.push(this.rewind_button);
    this.sampler_pads.push(this.forward_button);

    //#####################################################
    // 3) Mode change section
    // This is where the magic happens, when you press a mode button it will disconnect currently used pads and connect new ones
    this.currentPadModeButton = null; // Keep track of the currently active mode button

    // 3.1) Hotcue mode button
    this.hotcue_mode_button = new GenericButton({
        deckNumber: number,
        buttonType: "hotcue_mode",

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_hotcue_button_note,
        ledMidiShiftNote: LED_hotcue_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            deck.change_pad_mode("hotcue");
        },

        keyDownShiftAction: function() {
            deck.change_pad_mode("hotcue_page_2");
        }
    });
    // 3.2) Autoloop mode button
    this.autoloop_mode_button = new GenericButton({
        deckNumber: number,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_autoloop_button_note,
        ledMidiShiftNote: LED_autoloop_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            //console.warn(`Switching to autoloop pad mode.`);
            deck.change_pad_mode("autoloop");
        },

        keyDownShiftAction: function() {
            if (useRollAsBeatgridAdjustmens) {
                deck.change_pad_mode("beatgrid");
            } else {
                deck.change_pad_mode("roll");
            }
        }
    });
    // 3.3) FaderCuts mode button
    this.fader_cuts_mode_button = new GenericButton({
        deckNumber: number,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_fadercuts_button_note,
        ledMidiShiftNote: LED_fadercuts_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            console.warn("FaderCuts mode button pressed.");
            if (useFadercutsAsStems) {
                deck.change_pad_mode("stems");
            } else {
                deck.change_pad_mode("fadercuts");
            }
        },

        keyDownShiftAction: function() {
            console.warn("Shift + FaderCuts mode button pressed.");
            if (useFadercutsAsStems) {
                deck.change_pad_mode("fadercuts");
            } else {
                deck.change_pad_mode("stems");
            }
        }
    });
    // 3.4) Sampler mode button
    this.sampler_mode_button = new GenericButton({
        deckNumber: number,

        ledMidiChan: LED_pad_mode_button_midi_chan + midi_chan,
        ledMidiNote: LED_sampler_button_note,
        ledMidiShiftNote: LED_sampler_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            deck.change_pad_mode("sampler");
        },

        keyDownShiftAction: function() {
            console.warn("Shift + Sampler mode button pressed.");
            // Shift + sampler mode remapped to be keylock toggle
            if (useScratchBanksAsKeylock) {
                script.toggleControl(this.deckGroup, "keylock");
                this.SetShiftLED(LED_ON);
                deck.delayedTasks.addDelayedTask(() => {
                    this.SetShiftLED(LED_OFF);
                }, 50);
                deck.delayedTasks.addDelayedTask(() => {
                    this.SetShiftLED(LED_ON);
                }, 100);
                deck.delayedTasks.addDelayedTask(() => {
                    this.SetShiftLED(LED_OFF);
                }, 150);
                deck.delayedTasks.addDelayedTask(() => {
                    this.SetShiftLED(false);
                }, 200);
            }
        }
    });

    this.reconnectPadButtons = function() {
        for (const button of this.active_pad_buttons) {
            button.Connect();
        }
    };
    // 3.2) Pad mode change handler
    // This is where the magic happens, when you press a mode button it will disconnect currently used pads and connect new ones
    this.change_pad_mode = function(new_mode) {
        console.warn(`Changing pad mode to: ${new_mode}`);
        if (new_mode == this.active_pad_mode) {
            return; // No change needed
        }

        // Disconnect current active pad buttons
        if (this.active_pad_buttons) {
            for (const button of this.active_pad_buttons) {
                button.Disconnect();
            }
        }

        if (this.currentPadModeButton && new_mode !== "none") {
            if (this.currentPadModeButton.ledState != LED_OFF) {
                this.currentPadModeButton.SetLED(false); // Turn off the LED of the previous mode button
            }
            if (this.currentPadModeButton.shiftLedState != LED_OFF) {
                this.currentPadModeButton.SetShiftLED(false); // Turn off the shift LED of the previous mode button
            }
        }

        // Update the active pad mode and buttons based on the new mode
        switch (new_mode) {
            case "hotcue":
                this.active_pad_mode = "hotcue";
                this.active_pad_buttons = this.hotcue_pads;
                this.currentPadModeButton = this.hotcue_mode_button; // Update the current mode button
                this.currentPadModeButton.SetLED(true); // Turn on the LED of the current mode button
                this.currentPadModeButton.SetShiftLED(false); // Ensure the shift LED is off for the current mode button
                //this.reconnectPadButtons();
                deck.UpdateHotcueLed(false);
                break;
            case "hotcue_page_2":
                this.active_pad_mode = "hotcue_page_2";
                this.active_pad_buttons = this.hotcue_pads_page_2;
                this.currentPadModeButton = this.hotcue_mode_button; // Update the current mode button
                this.currentPadModeButton.SetLED(false); // Turn on the LED of the current mode button
                this.currentPadModeButton.SetShiftLED(true); // Ensure the shift LED is off for the current mode button
                this.reconnectPadButtons();
                deck.UpdateHotcueLed(true);
                break;
            case "autoloop":
                console.warn(`Switching to autoloop pad mode.`);
                this.active_pad_mode = "autoloop";
                this.active_pad_buttons = this.autoloop_pads;
                this.currentPadModeButton = this.autoloop_mode_button; // Update the current mode button
                this.currentPadModeButton.SetLED(true); // Turn on the LED of the current mode button
                this.currentPadModeButton.SetShiftLED(false); // Ensure the shift LED is off for the current mode button
                this.reconnectPadButtons();
                deck.UpdateLoopLed();
                deck.TransportRestoreLed();
                break;
            case "roll":
                this.active_pad_mode = "roll";
                this.active_pad_buttons = this.roll_pads;
                this.currentPadModeButton = this.autoloop_mode_button; // Update the current mode button
                this.currentPadModeButton.SetLED(false); // Turn on the LED of the current mode button
                this.currentPadModeButton.SetShiftLED(true); // Ensure the shift LED is off for the current mode button                
                this.reconnectPadButtons();
                deck.UpdateRollLed();
                deck.TransportRestoreLed();
                break;
            case "beatgrid":
                this.active_pad_mode = "beatgrid";
                this.active_pad_buttons = this.beatgrid_adjust_pads;
                this.currentPadModeButton = this.autoloop_mode_button; // Update the current mode button
                this.currentPadModeButton.SetLED(false); // Turn on the LED of the current mode button
                this.currentPadModeButton.SetShiftLED(true); // Ensure the shift LED is off for the current mode button
                this.reconnectPadButtons();
                deck.UpdateBeatgridAdjustLed();
                deck.TransportRestoreLed();
                break;
            case "fadercuts":
                this.active_pad_mode = "fadercuts";
                this.active_pad_buttons = this.faderCuts_pads;
                this.currentPadModeButton = this.fader_cuts_mode_button; // Update the current mode button
                if (useFadercutsAsStems) {
                    this.currentPadModeButton.SetLED(false); // Turn on the LED of the current mode button
                    this.currentPadModeButton.SetShiftLED(true); // Ensure the shift LED is off for the current mode button                
                } else {
                    this.currentPadModeButton.SetLED(true); // Turn off the LED of the current mode button
                    this.currentPadModeButton.SetShiftLED(false); // Turn on the shift LED for the current mode button
                }
                this.reconnectPadButtons();
                deck.UpdateFaderCuts()
                deck.TransportRestoreLed();
                break;
            case "stems":
                this.active_pad_mode = "stems";
                this.active_pad_buttons = this.stem_pads;
                this.currentPadModeButton = this.fader_cuts_mode_button; // Both fadercuts and stems use the same mode button
                //deck.UpdateStemLed(); // Update the LED state according to the current stem state (muted/unmuted)
                if (useFadercutsAsStems) {
                    this.currentPadModeButton.SetLED(true); // Turn on the LED of the current mode button
                    this.currentPadModeButton.SetShiftLED(false); // Ensure the shift LED is off for the current mode button                
                } else {
                    this.currentPadModeButton.SetLED(false); // Turn off the LED of the current mode button
                    this.currentPadModeButton.SetShiftLED(true); // Turn on the shift LED for the current mode button
                }
                this.reconnectPadButtons();
                deck.TransportRestoreLed();
                deck.delayedTasks.addDelayedTask(() => {
                    deck.UpdateStemLed();
                }, 20);
                break;
            case "sampler":
                this.active_pad_mode = "sampler";
                this.active_pad_buttons = this.sampler_pads;
                this.currentPadModeButton = this.sampler_mode_button; // Update the current mode button
                this.currentPadModeButton.SetLED(true); // Turn on the LED of the current mode button
                if (useScratchBanksAsKeylock) {
                    this.currentPadModeButton.SetShiftLED(false); // Ensure the shift LED is off for the current mode button    
                } else {
                    this.currentPadModeButton.SetShiftLED(LED_OFF); // Ensure the shift LED is off for the current mode button
                }
                this.reconnectPadButtons();
                this.UpdateSamplerLed();
                deck.TransportRestoreLed();
                break;
            case "none":
                this.active_pad_mode = "";
                this.active_pad_buttons = this.emptyStubButtons;
                this.currentPadModeButton = null; // Update the current mode button
                return;
            default:
                print(`Unknown pad mode: ${new_mode}`);
                return; // Exit if the mode is unknown
        }

        // Connect the new active pad buttons
        for (const button of this.active_pad_buttons) {
            button.Connect();
        }
    };

    this.pitch = new components.Pot({
        inKey: "rate",
        outMin: -1,
        outMax: 1,
        inSetParameter: function(value) {
            // 'value' is the normalized (0-1) value from the MIDI input.
            const processedValue = 1 - value;

            let calculatedValue = this.outMin + processedValue * (this.outMax - this.outMin);

            if (this.inKey === "rateRange") {
                const originalCalculatedValue = calculatedValue;
                // Round to nearest integer percentage for the Mixxx GUI and controller display.
                calculatedValue = Math.round(calculatedValue * 100) / 100;
                NS4FX.dbg(
                    `Setting rateRange for ${this.group
                    }. Input: ${value.toFixed(4)
                    }, Inverted: ${processedValue.toFixed(4)
                    }, Calculated: ${originalCalculatedValue.toFixed(4)
                    }, Rounded: ${calculatedValue.toFixed(2)}`
                );
            }

            engine.setValue(this.group, this.inKey, calculatedValue);
        },
        shift: function() {
            this.inKey = "rateRange";
            this.outMin = 0.04;
            this.outMax = 0.90;
            engine.softTakeover(this.group, "rate", true);
        },
        unshift: function() {
            this.inKey = "rate";
            this.outMin = -1;
            this.outMax = 1;
            engine.softTakeoverIgnoreNextValue(this.group, "rate");
        }
    });
    if (!this.active) {
        this.pitch.firstValueReceived = true;
    }

    const pitch_button_handler = function(channel, control, value, status, _group) {
        // 'this' is the button component
        const is_press = this.isPress(channel, control, value, status);
        this.is_pressed = is_press;

        if (useScratchBanksAsKeylock) {
            // Use moddified mapping where keylock is set with pitchplay button combo
            if (is_press) {
                // This is the first button pressed, perform standard/shifted action
                engine.setValue(this.group, this.inKey, 1);
            } else { // button release
                // This button was used for its primary/shifted action.
                engine.setValue(this.group, this.inKey, 0);
            }
        } else {
            // Use default mapping mode
            if (is_press) {
                if (this.other.is_pressed) {
                    // Second button was pressed, toggle keylock
                    script.toggleControl(this.group, "keylock");
                    // Mark both as having performed a keylock action to handle release correctly
                    this.keylock_action = true;
                    this.other.keylock_action = true;
                } else {
                    // This is the first button pressed, perform standard/shifted action
                    engine.setValue(this.group, this.inKey, 1);
                }
            } else { // button release
                if (this.keylock_action) {
                    // This button was part of a keylock toggle.
                    // On release, just reset its flag.
                    this.keylock_action = false;
                } else {
                    // This button was used for its primary/shifted action.
                    engine.setValue(this.group, this.inKey, 0);
                }
            }
        }
    };

    this.pitch_bend_up = new components.Button({
        inKey: "rate_temp_up",
        input: pitch_button_handler,
        shift: function() { this.inKey = "pitch_up"; },
        unshift: function() { this.inKey = "rate_temp_up"; },
    });

    this.pitch_bend_down = new components.Button({
        inKey: "rate_temp_down",
        input: pitch_button_handler,
        shift: function() { this.inKey = "pitch_down"; },
        unshift: function() { this.inKey = "rate_temp_down"; },
    });

    this.pitch_bend_up.other = this.pitch_bend_down;
    this.pitch_bend_down.other = this.pitch_bend_up;

    const key_up_or_down = function(channel, control, value, status, _group) {
        this.is_pressed = this.isPress(channel, control, value, status);
        if (this.is_pressed) {
            if (this.other.is_pressed) {
                // reset if both buttons are pressed
                engine.setValue(deck.currentDeck, "pitch_adjust", 0.0);
            } else {
                this.inSetValue(1.0);
            }
        }
    };
    this.key_up = new components.Button({
        inKey: "pitch_up",
        direction: 1,
        input: key_up_or_down,
    });
    this.key_down = new components.Button({
        inKey: "pitch_down",
        direction: -1,
        input: key_up_or_down,
    });
    this.key_up.other = this.key_down;
    this.key_down.other = this.key_up;

    /*******************************************
    *           LOOP CONTROLS 
    ******************************************/
    // Helpers
    this.LoopSetupAndEnable = function() {
        const loopEnabled = engine.getValue(deckGroup, "loop_enabled");
        const loopStartPosition = engine.getValue(deckGroup, "loop_start_position");
        const loopEndPosition = engine.getValue(deckGroup, "loop_end_position");
        const currentPosition = engine.getValue(deckGroup, "playposition");
        const trackSamples = engine.getValue(deckGroup, "track_samples");

        // Convert currentPosition to samples
        const currentSamplePosition = currentPosition * trackSamples;

        if (loopEnabled) {
            // If a loop is active, we deactivate it
            engine.setValue(deckGroup, "loop_enabled", 0);
        } else if (loopStartPosition >= 0 && loopEndPosition > loopStartPosition &&
            currentSamplePosition >= loopStartPosition && currentSamplePosition <= loopEndPosition) {
            // If we are inside a defined loop, we activate it
            engine.setValue(deckGroup, "loop_enabled", 1);
        } else {
            // Otherwise we set a new loop
            engine.setValue(deckGroup, "beatloop_activate", 1);
        }
        console.warn(`loop_toggle: loop_start_position= ${loopStartPosition}, loop_end_position= ${loopEndPosition}, loop_enabled= ${engine.getValue(deckGroup, "loop_enabled")}`);
    };

    this.loop_toggle = new GenericButton({
        deckNumber: number,
        buttonType: "loop",

        ledMidiChan: LED_loop_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_loop_toggle_button_note,
        ledMidiShiftNote: LED_loop_toggle_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        longPressTime: 3, // 3 * 100ms = 300ms

        // loop toggle
        buttonPressAction: function() {
            deck.LoopSetupAndEnable();
        },

        // reloop
        buttonPressShiftAction: function() {
            const loopEnabled = engine.getValue(this.deckGroup, "loop_enabled");
            if (loopEnabled) {
                // If the loop is active, we deactivate it
                engine.setValue(this.deckGroup, "loop_enabled", 0);
                this.SetLED(false);
            } else {
                // If no loop is active, we activate the last loop
                engine.setValue(this.deckGroup, "reloop_toggle", 1);
                this.SetLED(true);
            }
        },

        // loop anchor
        buttonHoldAction: function() {
            script.toggleControl(this.deckGroup, "loop_anchor");

            var currentLedValue =  this.ledState == this.ledOnValue;

            this.SetLED(!currentLedValue);
            this.SetShiftLED(!currentLedValue);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(currentLedValue);
                this.SetShiftLED(currentLedValue);
            }, 50);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(!currentLedValue);
                this.SetShiftLED(!currentLedValue);
            }, 100);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(currentLedValue);
                this.SetShiftLED(currentLedValue);
            }, 150);
        },

        makeConnection: function() {
            // Make connection for asynchronous updates from the engine
            const btn = this;
            this.connection = engine.makeConnection(this.deckGroup, `loop_enabled`, function(value) {btn.asyncUpdate(value)});
        },

        asyncUpdate: function(value) {//, group, control) {
            // Process async update from the engine
            if (!this.ignoreAsync) {
                deck.UpdateLoopLed();
            }
        }
    });
    this.loop_toggle.makeConnection();

    this.loop_double = new GenericButton({
        deckNumber: number,
        buttonType: "loop",

        ledMidiChan: LED_loop_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_loop_double_button_note,
        ledMidiShiftNote: LED_loop_double_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "loop_double", 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpAction: function() {
            this.ignoreAsync = true;
            this.SetLED(false);
            this.SetShiftLED(false);
            deck.delayedTasks.addDelayedTask(() => {
                this.ignoreAsync = false;
            }, 50);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, "loop_out", 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            console.warn("Key up shift action triggered for loop_out");
            engine.setValue(this.deckGroup, "loop_out", 0);
            this.SetLED(false);
            this.SetShiftLED(false);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(true);
                this.SetShiftLED(true);
            }, 50);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(false);
                this.SetShiftLED(false);
            }, 100);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(true);
                this.SetShiftLED(true);
            }, 150);
        },

        makeConnection: function() {
            // Make connection for asynchronous updates from the engine
            const btn = this;
            this.connection = engine.makeConnection(this.deckGroup, `beatloop_size`, function(value) {btn.asyncUpdate(value)});
        },

        asyncUpdate: function(value) {//, group, control) {
            // Process async update from the engine
            if (!this.ignoreAsync) {
                deck.UpdateLoopLed();
            }
        }
    });
    this.loop_double.makeConnection();

    this.loop_halve = new GenericButton({
        deckNumber: number,
        buttonType: "loop",

        ledMidiChan: LED_loop_buttons_midi_chan + midi_chan,
        ledMidiNote: LED_loop_half_button_note,
        ledMidiShiftNote: LED_loop_half_shift_note,

        ledOnValue: LED_ON,
        ledOffValue: LED_DIM,

        keyDownAction: function() {
            engine.setValue(this.deckGroup, "loop_halve", 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpAction: function() {
            this.SetLED(false);
            this.SetShiftLED(false);
        },

        keyDownShiftAction: function() {
            engine.setValue(this.deckGroup, "loop_in", 1);
            this.SetLED(true);
            this.SetShiftLED(true);
        },

        keyUpShiftAction: function() {
            console.warn("Key up shift action triggered for loop_in");
            engine.setValue(this.deckGroup, "loop_in", 0);
            this.SetLED(false);
            this.SetShiftLED(false);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(true);
                this.SetShiftLED(true);
            }, 50);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(false);
                this.SetShiftLED(false);
            }, 100);
            deck.delayedTasks.addDelayedTask(() => {
                this.SetLED(true);
                this.SetShiftLED(true);
            }, 150);
        }
    });

    const eq_group = `[EqualizerRack1_${this.currentDeck}_Effect1]`;
    this.high_eq = new components.Pot({group: eq_group, inKey: "parameter3"});
    this.mid_eq = new components.Pot({group: eq_group, inKey: "parameter2"});
    this.low_eq = new components.Pot({group: eq_group, inKey: "parameter1"});

    this.filter = new components.Pot({
        group: `[QuickEffectRack1_${this.currentDeck}]`,
        inKey: "super1",
    });

    this.gain = new components.Pot({
        group: this.currentDeck,
        inKey: "pregain",
    });

    /*******************************************
    *           DECK HELPER FUNCTIONS
    ******************************************/

    this.SetAllLeds = function(led_state) {
        this.play_button.SetLED(led_state);
        this.cue_button.SetLED(led_state);

        this.hotcue_mode_button.SetLED(led_state);
        this.autoloop_mode_button.SetLED(led_state);
        this.fader_cuts_mode_button.SetLED(led_state);
        this.sampler_mode_button.SetLED(led_state);

        for (const button in this.hotcue_buttons) {
            this.hotcue_buttons[button].SetLED(led_state);
        }
    }

    this.DisconnectPadButtons = function() {
        for (const button of this.active_pad_buttons) {
            console.warn(`[PAD BUTTON] Disconnecting button ${button.buttonNumber} with active pad mode = ${this.active_pad_mode}`);
            button.Disconnect();
        }
        this.hotcue_mode_button.Disconnect();
        this.autoloop_mode_button.Disconnect();
        this.fader_cuts_mode_button.Disconnect();
        this.sampler_mode_button.Disconnect();

        this.change_pad_mode("none");
    }

    this.reconnectComponents(function(c) {
        if (c.group === undefined) {
            c.group = deck.currentDeck;
        }
    });

    this.setActive = function(active) {
        this.active = active;

        if (active) {
            // trigger soft takeover on the pitch control
            engine.softTakeoverIgnoreNextValue(this.group, "rate");
            this.pitch.disconnect();
        }
    };

    /*******************************************
    *       PAD MODE RESTORE FUNCTIONS
    ******************************************/
    this.TransportRestoreLed = function() {
        for (var i = 0; i < 4; i++) {
            if (this.transport_pads[i].isPressed) {
                this.transport_pads[i].SetLED(true);
            } else {
                this.transport_pads[i].SetLED(false);
            }
            this.transport_pads[i].SetShiftLED(LED_OFF);
        }
    }

    this.UpdateHotcueLed = function(page2) {
        var padModeName = "hotcue";
        if (page2)
            padModeName = "hotcue_page_2";

        console.warn(`[UpdateHotcueLed][${deckGroup}] Active pad mode: ${this.active_pad_mode}, Page2: ${page2}`);
        if (this.active_pad_mode !== padModeName) {
            console.warn(`[PAD MODE] Warning: active pad mode is not ${padModeName}, it is ${this.active_pad_mode}`)
            return;
        }

        if (!this.active_pad_buttons[0]) {
            console.warn(`[BUTTON] Warning: pad buttons not connected to any mode`);
            return;
        }

        if (this.active_pad_buttons[0].buttonType != "hotcue" && this.active_pad_buttons[0].buttonType != "hotcue_page_2") {
            console.warn(`[PAD MODE] Warning: active pad button type is not hotcue or hotcue_page_2, it is ${this.active_pad_buttons[0].buttonType}`);
            return;
        }

        for (var i = 0; i < 8; i++) {
            var hotCueNumber = i + 1;
            if (page2)
                hotCueNumber = i + 1 + 8;

            console.warn(`this.active_pad_buttons[i].buttonType = ${this.active_pad_buttons[i].buttonType}`);
            if (this.active_pad_buttons[i].buttonType == padModeName) {
                var isDefined = (engine.getValue(deckGroup, "hotcue_" + hotCueNumber + "_status") > 0);
                console.warn(`isDefined ${isDefined}, hotcue_${hotCueNumber}_status = ${engine.getValue(deckGroup, "hotcue_" + hotCueNumber + "_status")}`);
                var cueStatus = engine.getValue(deckGroup, "hotcue_" + hotCueNumber + "_status")

                /*if (engine.getValue(deckGroup, `hotcue_${hotCueNumber}_type`) == 4) {
                    // Hotcue is a loop
                    if (engine.getValue(deckGroup, "loop_enabled")) {
                        this.active_pad_buttons[i].SetLED(LED_ON);
                        this.active_pad_buttons[i].SetShiftLED(LED_ON);
                    } else {
                        this.active_pad_buttons[i].SetLED(true);
                        this.active_pad_buttons[i].SetShiftLED(true);
                    }
                } else {
                    // Hotcue is not a loop
                    this.active_pad_buttons[i].SetLED(isDefined);
                    this.active_pad_buttons[i].SetShiftLED(isDefined);
                }*/
                switch (cueStatus) {
                    case 0:
                        this.active_pad_buttons[i].SetLED(false);
                        this.active_pad_buttons[i].SetShiftLED(false);
                        break;
                    case 1:
                        this.active_pad_buttons[i].SetLED(true);
                        this.active_pad_buttons[i].SetShiftLED(true);
                        break;
                    case 2:
                        this.active_pad_buttons[i].SetLED(LED_ON);
                        this.active_pad_buttons[i].SetShiftLED(LED_ON);
                        break;
                    default:
                        this.active_pad_buttons[i].SetLED(false);
                        this.active_pad_buttons[i].SetShiftLED(false);
                        break;
                }
            }
        }

        if (!useAdditionalHotcues) {
            this.TransportRestoreLed();
        }
    }


    // Periodic checking of autoloop pad LEDs is required to make workaround work correctly
    this.previousLoopEnabled = false;
    this.previousLoopLength = 0;
    this.UpdateLoopLed = function() {
        var loop_enabled = engine.getValue(deckGroup, "loop_enabled");
        var loop_length = engine.getValue(deckGroup, "beatloop_size");

        console.warn(`[UpdateLoopLed][${deckGroup}] Loop enabled: ${loop_enabled}, Loop length: ${loop_length}`);
        if (engine.getValue(deckGroup, "track_loaded")) {
            if (loop_enabled) {
                this.loop_toggle.SetLED(true);
                this.loop_toggle.SetShiftLED(true);
            } else {
                this.loop_toggle.SetLED(false);
                this.loop_toggle.SetShiftLED(false);
            }

            // Pad LED section for autoloop mode
            if (this.active_pad_mode == "autoloop") {
                // Update autoloop pad LEDs only if loop enabled state has changed to ease cpu load
                if (loop_enabled !== this.previousLoopEnabled || loop_length !== this.previousLoopLength) {
                    console.warn(`Loop enabled: ${loop_enabled}, Loop length: ${loop_length}`);
                    for (const button of this.autoloop_pads) {
                        if (button.loop_length !== undefined) {
                            if (button.loop_length === loop_length && loop_enabled) {
                                button.SetLED(true);
                            } else {
                                button.SetLED(false);
                            }
                        } else {
                            button.SetLED(false);
                        }
                    }
                }
                this.previousLoopEnabled = loop_enabled;
                this.previousLoopLength = loop_length;
            }
        } else {
            this.loop_double.SetLED(LED_OFF);
            this.loop_double.SetShiftLED(LED_OFF);
            this.loop_halve.SetLED(LED_OFF);
            this.loop_halve.SetShiftLED(LED_OFF);
            this.loop_toggle.SetLED(LED_OFF);
            this.loop_toggle.SetShiftLED(LED_OFF);
        }
    }

    this.UpdateRollLed = function() {
        // basically just reset buttons to off (dim) state
        if (this.active_pad_mode !== "roll") {
            return;
        }

        for (const button of this.roll_pads) {
            if (button === undefined) {
                continue;
            }

            button.SetLED(false);
            button.SetShiftLED(false);
        }
    }

    this.UpdateBeatgridAdjustLed = function() {
        // basically just reset buttons to off (dim) state
        if (this.active_pad_mode !== "beatgrid") {
            return;
        }

        for (const button of this.beatgrid_adjust_pads) {
            if (button === undefined) {
                continue;
            }

            button.SetLED(false);
            button.SetShiftLED(false);
        }
    }    

    this.UpdateFaderCuts = function() {
        // basically just reset buttons to off (dim) state
        if (this.active_pad_mode !== "fadercuts") {
            return;
        }

        for (const button of this.faderCuts_pads) {
            if (button === undefined) {
                continue;
            }

            button.SetLED(false);
            button.SetShiftLED(false);
        }
    }    

    this.UpdateStemLed = function() {
        if (this.active_pad_mode !== "stems") {
            return;
        }

        //this.TransportRestoreLed();
        const numStems = engine.getValue(deckGroup, "stem_count");
        console.warn(`Number of stems: ${numStems}`);

        for (const button of this.stem_pads) {
            if (button === undefined) {
                continue;
            }

            if (button.buttonType === "stem") {
                const stemNumber = button.buttonNumber; // Calculate stem number (1-4)

                if (stemNumber < 1 || stemNumber > numStems) {
                    console.warn(`Invalid stem number: ${stemNumber}`);
                    button.SetLED(LED_OFF);
                    button.SetShiftLED(LED_OFF);
                    continue;
                }

                const stemGroup = `[Channel${deck.number}_Stem${stemNumber}]`;

                let isStemMuted = engine.getValue(stemGroup, "mute");
                if (!isStemMuted) {
                    button.SetLED(true);
                    button.SetShiftLED(true);
                } else {
                    button.SetLED(false);
                    button.SetShiftLED(false);
                }

                button.updateEffectIndicatorLed();
            }
        }
    }

    this.UpdateSamplerLed = function() {
        if (this.active_pad_mode !== "sampler") {
            return;
        }

        for (const button of this.sampler_pads) {
            if (button === undefined) {
                continue;
            }

            const samplerGroup = `[Sampler${button.buttonNumber}]`; // Group of the corresponding sampler
            const isTrackLoaded = engine.getValue(samplerGroup, "track_loaded"); // Check if a track is loaded
            
            if (isTrackLoaded) {
                button.SetLED(false);
                button.SetShiftLED(false);
            } else {
                button.SetLED(LED_OFF);
                button.SetShiftLED(LED_OFF);
            }
        }
    }

    /*******************************************
    *       REGISTER BUTTONS TO TIMER
    ******************************************/
    NS4FX.buttonTimer.RegisterButton(this.play_button);
    NS4FX.buttonTimer.RegisterButton(this.cue_button);
    NS4FX.buttonTimer.RegisterButton(this.sync_button);
    NS4FX.buttonTimer.RegisterButton(this.pfl_button);

    NS4FX.buttonTimer.RegisterButton(this.hotcue_mode_button);
    NS4FX.buttonTimer.RegisterButton(this.autoloop_mode_button);
    NS4FX.buttonTimer.RegisterButton(this.fader_cuts_mode_button);
    NS4FX.buttonTimer.RegisterButton(this.sampler_mode_button);

    for (let i = 0; i < 8; i++) {
        NS4FX.buttonTimer.RegisterButton(this.hotcue_pads[i]);
        NS4FX.buttonTimer.RegisterButton(this.hotcue_pads_page_2[i]);
        NS4FX.buttonTimer.RegisterButton(this.autoloop_pads[i]);
        NS4FX.buttonTimer.RegisterButton(this.faderCuts_pads[i]);
        NS4FX.buttonTimer.RegisterButton(this.stem_pads[i]);
        NS4FX.buttonTimer.RegisterButton(this.sampler_pads[i]);
    }

    NS4FX.buttonTimer.RegisterButton(this.loop_toggle);
    NS4FX.buttonTimer.RegisterButton(this.loop_double);
    NS4FX.buttonTimer.RegisterButton(this.loop_halve);

    NS4FX.buttonTimer.RegisterButton(this.intro_button);
    NS4FX.buttonTimer.RegisterButton(this.outro_button);
    NS4FX.buttonTimer.RegisterButton(this.beatjump_backwards);
    NS4FX.buttonTimer.RegisterButton(this.beatjump_forwards);


    /*******************************************
     *             DECK EVENTS
     ******************************************/
    this.DeckInitEvent = function() {
        // Disconnect all buttons when the deck is initialized
        if (engine.getValue(deckGroup, "play")) {
            return;
        }
        this.play_button.Disconnect();
        this.cue_button.Disconnect();
        this.sync_button.Disconnect();
        //this.pfl_button.disconnect(); // PFL button should remain connected just to keep the convention
        this.pfl_button.setEngineState(false);

        this.loop_toggle.Disconnect();
        this.loop_double.Disconnect();
        this.loop_halve.Disconnect();

        this.DisconnectPadButtons();

        /*if (engine.getValue(deckGroup, "track_loaded")) {
            this.TrackLoadEvent();
        }*/
    };

    this.TrackPlayEvent = function() {
        this.play_button.LedBlinkEnable(false);
        this.play_button.SetLED(true);

        this.cue_button.LedBlinkEnable(false);
        this.cue_button.SetLED(false);
    };

    this.TrackStopEvent = function() { 
        this.play_button.LedBlinkEnable(true);
        this.cue_button.LedBlinkEnable(true);
    };

    this.TrackLoadEvent = function() {
        // Connect all necessary buttons when a track is loaded
        this.play_button.Connect();
        this.cue_button.Connect();
        this.sync_button.Connect();

        this.loop_toggle.Connect();
        this.loop_double.Connect();
        this.loop_halve.Connect();

        this.hotcue_mode_button.Connect();
        this.autoloop_mode_button.Connect();
        this.fader_cuts_mode_button.Connect();
        this.sampler_mode_button.Connect();
    
        // Set initial LED states for buttons after track load
        this.play_button.LedBlinkEnable(false);
        this.play_button.SetLED(false);
        this.play_button.SetShiftLED(false);
        this.sync_button.SetLED(false);
        this.sync_button.SetShiftLED(false);
        this.pfl_button.SetLED(false);
        this.cue_button.LedBlinkEnable(true);

        this.loop_toggle.SetLED(false);
        this.loop_toggle.SetShiftLED(false);
        this.loop_double.SetLED(false);
        this.loop_double.SetShiftLED(false);
        this.loop_halve.SetLED(false);
        this.loop_halve.SetShiftLED(false);

        this.hotcue_mode_button.SetLED(false);
        if (usePitchPlayForMoreHotcues) {
            this.hotcue_mode_button.SetShiftLED(false); // for 2nd page of hotcues
        }
        this.autoloop_mode_button.SetLED(false); // for autoloop mode
        this.autoloop_mode_button.SetShiftLED(false); // for roll mode
        this.fader_cuts_mode_button.SetLED(false); // for fader cuts or stems
        this.fader_cuts_mode_button.SetShiftLED(false); // for stems or fader cuts
        this.sampler_mode_button.SetLED(false);

        if (useScratchBanksAsKeylock) {
            this.sampler_mode_button.SetShiftLED(false); // for keylock mode
        } else {
            this.sampler_mode_button.SetShiftLED(LED_OFF); // for non-keylock mode
        }

        this.change_pad_mode(`none`);
        this.change_pad_mode(`${defaultPadMode}`);
    };

    this.TrackEjectEvent = function() {
        this.play_button.Disconnect();
        this.cue_button.Disconnect();
        this.sync_button.Disconnect();

        this.loop_toggle.Disconnect();
        this.loop_double.Disconnect();
        this.loop_halve.Disconnect();
        
        this.DisconnectPadButtons();
    }

    /*******************************************
    *       DECK PERIODIC TASKS
    ******************************************/
    if (this.deckPeriodicTimer == null) {
        this.deckPeriodicTimer = engine.beginTimer(
            20,
            () => this.DeckPerioodicTasks()
        );
    }

    var prescaler = 0;
    this.DeckPerioodicTasks = function() {
        /*prescaler++;
        if (prescaler++ % 5 !== 0) {
            // 20ms * 5 = 100ms section

            // This is a half dirty workaround to keep autoloop LEDs in sync with the actual loop state
            // unfortunately, engine.getValue(deckGroup, "loop_enabled") doesn't reliably return correct loop state
            // so we have to poll it periodically. The issue is most likely caused by some race condition or scheduler timing problem.
            // without this workaround LEDs might not reflect the actual loop state correctly at complete random
            this.UpdateLoopLed();
        }*/

        deck.delayedTasks.processTasks();
    }

    // Finally after setting up all the controls and periodic tasks, initialize the deck to its initial state
    this.DeckInitEvent(); 
};

NS4FX.Deck.prototype = new components.Deck();

NS4FX.Sampler = function(base) {
    for (let i = 1; i <= 4; ++i) {
        this[i] = new components.SamplerButton({
            midi: [0x9F, 0x20 + i],
            number: base + i - 1,
            loaded: 0x00,
            playing: 0x7F,
        });
    }
};

NS4FX.Sampler.prototype = new components.ComponentContainer();

NS4FX.HeadGain = function(sampler) {
    components.Pot.call(this);

    this.ignore_next = null;
    this.shifted = false;
    this.sampler = sampler;
    this.sampler.forEachComponent(function(component) {
        engine.softTakeover(component.group, "volume", true);
    });
};
NS4FX.HeadGain.prototype = new components.Pot({
    group: "[Master]",
    inKey: "headGain",
    input: function(channel, control, value, status, group) {
        // we call softTakeoverIgnoreNextValue() here on the non-targeted
        // control only if the control was moved when focus was switched. This
        // is to avoid a phantom triggering of soft takeover that can happen if
        // ignoreNextValue() is called un-conditionally when the control target
        // is changed (like in shift()/unshift()).
        if (this.ignore_next === "sampler" && !this.shifted) {
            this.sampler.forEachComponent(function(component) {
                engine.softTakeoverIgnoreNextValue(component.group, "volume");
            });
            this.ignore_next = null;
        } else if (this.ignore_next === "headgain" && this.shifted) {
            engine.softTakeoverIgnoreNextValue(this.group, this.inKey);
            this.ignore_next = null;
        }

        if (this.shifted) {
            // make head gain control the sampler volume when shifted
            const pot = this;
            this.sampler.forEachComponent(function(component) {
                engine.setParameter(component.group, "volume", pot.inValueScale(value));
            });
        } else {
            components.Pot.prototype.input.call(this, channel, control, value, status, group);
        }
    },
    shift: function() {
        this.shifted = true;
        this.ignore_next = "headgain";
    },
    unshift: function() {
        this.shifted = false;
        this.ignore_next = "sampler";
    },
});

NS4FX.BrowseKnob = function() {
    this.knob = new components.Encoder({
        group: "[Library]",
        inKey: "Move",
        input: function(_channel, _control, value, _status, _group) {
            NS4FX.dbg(`Browse knob input. Shift: ${NS4FX.shift}, inKey: ${this.inKey}, value: ${value}`);

            if (!engine.getValue("[PreviewDeck1]", "play")) {
                // if the preview deck is NOT playing perform normal scrolling action
                if (value === 1) {
                    engine.setValue(this.group, `${this.inKey}Down`, 1);
                } else if (value === 127) {
                    engine.setValue(this.group, `${this.inKey}Up`, 1);
                }
            } else {
                // if the preview deck IS currently playing jump between cue points
                if (this.inKey == "Scroll") {
                    // if shift key is pressed do the cue jumping
                    if (value === 1) {
                        gotoNextHotcue("[PreviewDeck1]");
                    } else if (value === 127) {
                        gotoPreviousHotcue("[PreviewDeck1]");
                    }
                } else {
                    // if shift is NOT pressed then scroll
                    if (value === 1) {
                        engine.setValue(this.group, `${this.inKey}Down`, 1);
                    } else if (value === 127) {
                        engine.setValue(this.group, `${this.inKey}Up`, 1);
                    }
                }
            }
        },
        unshift: function() {
            this.inKey = "Move";
        },
        shift: function() {
            this.inKey = "Scroll";
        },
    });

    this.button = new components.Button({
        group: "[Library]",
        inKey: "GoToItem", // Default action is to go to the selected item.
        input: function(_channel, _control, value, _status, _group) {
            NS4FX.dbg(`Browse button input. Shift: ${NS4FX.shift}, inKey: ${this.inKey}, value: ${value}`);

            if (this.inKey === "GoToItem") {
                if (value > 0) { // Button pressed
                    if (KnobButtonLoadToPreviewDeck == "previewStop" || KnobButtonLoadToPreviewDeck == "previewEject") {
                        // This option tries to emulate the same behavior as in traktor, where pressing browse know button while a track is highligted
                        // loads it to preview deck and starts playing. Pressing it again stops the preview playback
                        if (engine.getValue("[Library]", "focused_widget") == 3) {

                            if (!engine.getValue("[PreviewDeck1]", "play")) {
                                // Preview deck is NOT playing - load highlighted track and play it
                                engine.setValue("[PreviewDeck1]", "LoadSelectedTrackAndPlay", 1);
                            } else {
                                // Preview deck is playing - stop it
                                if (KnobButtonLoadToPreviewDeck == "previewStop") {
                                    engine.setValue("[PreviewDeck1]", "stop", 1);
                                } else if (KnobButtonLoadToPreviewDeck == "previewEject") {
                                    engine.setValue("[PreviewDeck1]", "stop", 1);
                                    engine.setValue("[PreviewDeck1]", "eject", 1);
                                    engine.setValue("[PreviewDeck1]", "eject", 0);
                                }
                            }
                        } else {
                            // Focus is NOT on the tracks - do default GotoItem operation
                            engine.setValue(this.group, this.inKey, 1);
                        }
                    } else {
                        engine.setValue(this.group, this.inKey, 1);
                    }
                }
            } else {
                engine.setValue(this.group, this.inKey, 1);
            }

        },
        unshift: function() {
            this.inKey = "GoToItem";
        },
        shift: function() { // When shifted, move focus instead of selecting.
            this.inKey = "MoveFocusBackward";
        },
    });
};

NS4FX.BrowseKnob.prototype = new components.ComponentContainer();

NS4FX.encodeNumToArray = function(number) {
    const isNegative = number < 0;
    // The controller expects a custom sign-magnitude format, not standard two's complement.
    // We work with the absolute value for the magnitude part.
    const absNumber = isNegative ? -number : number;

    const number_array = [
        (absNumber >> 28) & 0x0F,
        (absNumber >> 24) & 0x0F,
        (absNumber >> 20) & 0x0F,
        (absNumber >> 16) & 0x0F,
        (absNumber >> 12) & 0x0F,
        (absNumber >> 8) & 0x0F,
        (absNumber >> 4) & 0x0F,
        absNumber & 0x0F,
    ];

    // Manually set the first nibble to indicate the sign.
    if (isNegative) { number_array[0] = 0x07; } // Sign nibble for negative
    else { number_array[0] = 0x08; } // Sign nibble for positive

    return number_array;
};

NS4FX.sendScreenDurationMidi = function(deck, duration) {
    if (duration < 1) {
        duration = 1;
    }
    const durationArray = NS4FX.encodeNumToArray(duration - 1);

    const bytePrefix = [0xF0, 0x00, 0x20, 0x7F, deck, 0x03];
    const bytePostfix = [0xF7];
    const byteArray = bytePrefix.concat(durationArray, bytePostfix);
    midi.sendSysexMsg(byteArray, byteArray.length);
};

NS4FX.sendScreenTimeMidi = function(deck, time) {
    const timeArray = NS4FX.encodeNumToArray(time);

    const bytePrefix = [0xF0, 0x00, 0x20, 0x7F, deck, 0x04];
    const bytePostfix = [0xF7];
    const byteArray = bytePrefix.concat(timeArray, bytePostfix);
    midi.sendSysexMsg(byteArray, byteArray.length);
};

NS4FX.sendScreenBpmMidi = function(deck, bpm) {
    const bpmArray = NS4FX.encodeNumToArray(bpm);
    bpmArray.shift();
    bpmArray.shift();

    const bytePrefix = [0xF0, 0x00, 0x20, 0x7F, deck, 0x01];
    const bytePostfix = [0xF7];
    const byteArray = bytePrefix.concat(bpmArray, bytePostfix);
    midi.sendSysexMsg(byteArray, byteArray.length);
};

NS4FX.sendScreenPitchMidi = function(deck, rate) {
    const downIncreasesSpeed =
        engine.getValue(`[Channel${deck}]`, "rate_dir") === -1.0;
    if (downIncreasesSpeed) {
        rate = -rate;
    }

    const rateRange = engine.getValue(`[Channel${deck}]`, "rateRange");
    const valueToSend = Math.round(rate * rateRange * 10000);

    NS4FX.dbg(
        `Sending pitch value ${valueToSend
        } (rate: ${rate.toFixed(4)
        }, rateRange: ${rateRange.toFixed(2)
        }) to deck ${deck}`
    );

    // OFFSET-BINARY encoding (this matches the working positive case)
    let encoded = 0x800000 + valueToSend;

    // keep it 24-bit safe
    encoded &= 0xFFFFFF;

    const pitchArray = [
        (encoded >> 20) & 0x0F,
        (encoded >> 16) & 0x0F,
        (encoded >> 12) & 0x0F,
        (encoded >> 8) & 0x0F,
        (encoded >> 4) & 0x0F,
        encoded & 0x0F
    ];

    const bytePrefix = [0xF0, 0x00, 0x20, 0x7F, deck, 0x02];
    const bytePostfix = [0xF7];
    const byteArray = bytePrefix.concat(pitchArray, bytePostfix);

    midi.sendSysexMsg(byteArray, byteArray.length);
};


NS4FX.elapsedToggle = function() {

    const current_setting = engine.getValue("[Controls]", "ShowDurationRemaining");
    if (current_setting === 0) {
        // currently showing elapsed, set to remaining
        engine.setValue("[Controls]", "ShowDurationRemaining", 1);
    } else if (current_setting === 1) {
        // currently showing remaining, set to elapsed
        engine.setValue("[Controls]", "ShowDurationRemaining", 0);
    } else {
        // currently showing both (that means we are showing remaining, set to elapsed
        engine.setValue("[Controls]", "ShowDurationRemaining", 0);
    }
};

NS4FX.timeElapsedCallback = function(value, _group, _control) {
    // 0 = elapsed
    // 1 = remaining
    // 2 = both (we ignore this as the controller can't show both)
    let on_off;
    if (value === 0) {
        // show elapsed
        on_off = 0x00;
    } else if (value === 1) {
        // show remaining
        on_off = 0x7F;
    } else {
        // both, ignore the event
        return;
    }

    // update all 4 decks on the controller
    midi.sendShortMsg(0x90, 0x46, on_off);
    midi.sendShortMsg(0x91, 0x46, on_off);
    midi.sendShortMsg(0x92, 0x46, on_off);
    midi.sendShortMsg(0x93, 0x46, on_off);
};

NS4FX.timeMs = function(_deck, position, duration) {
    return Math.round(duration * position * 1000);
};

// these functions track if the user has let go of the jog wheel but it is
// still spinning
NS4FX.scratch_timer = []; // initialized before use (null is an acceptable value)
NS4FX.scratch_tick = [];  // initialized before use
NS4FX.resetScratchTimer = function(deck, tick) {
    if (!NS4FX.scratch_timer[deck]) { return; }
    NS4FX.scratch_tick[deck] = tick;
};

NS4FX.startScratchTimer = function(deck) {
    if (NS4FX.scratch_timer[deck]) { return; }

    NS4FX.scratch_tick[deck] = 0;
    NS4FX.scratch_timer[deck] = engine.beginTimer(20, () => {
        NS4FX.scratchTimerCallback(deck);
    });
};

NS4FX.stopScratchTimer = function(deck) {
    if (NS4FX.scratch_timer[deck]) {
        engine.stopTimer(NS4FX.scratch_timer[deck]);
    }
    NS4FX.scratch_timer[deck] = null;
};

NS4FX.scratchTimerCallback = function(deck) {
    // here we see if the platter is still physically moving even though the
    // platter is not being touched. For forward motion, we stop scratching
    // before the platter has physically stopped  and delay a little longer
    // when moving back. This is to mimic actual vinyl better.
    if ((NS4FX.scratch_direction[deck] // forward
        && Math.abs(NS4FX.scratch_tick[deck]) > 2)
        || (!NS4FX.scratch_direction[deck] // backward
            && Math.abs(NS4FX.scratch_tick[deck]) > 1)) {
        // reset tick detection
        NS4FX.scratch_tick[deck] = 0;
        return;
    }

    NS4FX.scratchDisable(deck);
};

NS4FX.scratchDisable = function(deck) {
    if (exitSlipmodeAfterScratching && engine.getValue(`[Channel${deck}]`, "slip_enabled")) {
        engine.setValue(`[Channel${deck}]`, "slip_enabled", 0);
    }
    NS4FX.searching[deck] = false;
    NS4FX.stopScratchTimer(deck);
    engine.scratchDisable(deck, false);
};

NS4FX.scratchEnable = function(deck) {
    const alpha = 1.0 / 8;
    const beta = alpha / 32;

    engine.scratchEnable(deck, 1240, 33 + 1 / 3, alpha, beta);
    NS4FX.stopScratchTimer(deck);
};

// The button that enables/disables scratching
// these arrays are indexed from 1, so we initialize them with 5 values
NS4FX.touching = [false, false, false, false, false];
NS4FX.searching = [false, false, false, false, false];
NS4FX.wheelTouch = function(channel, _control, value, _status, _group) {
    const deck = channel + 1;

    NS4FX.touching[deck] = (value === 0x7F);

    if (value === 0x7F) {
        // Touch pressed
        if (NS4FX.shift) {
            // Shift pressed -> Search (Seek)
            NS4FX.scratchDisable(deck);
            NS4FX.searching[deck] = true;
            NS4FX.stopScratchTimer(deck);
        } else if (NS4FX.wheel[channel] && !NS4FX.searching[deck]) {
            // Vinyl Mode ON -> Scratch
            NS4FX.scratchEnable(deck);
        } else {
            // Vinyl Mode OFF -> Pitch Bend (Nudge)
            NS4FX.scratchDisable(deck);
            NS4FX.searching[deck] = false;
            NS4FX.stopScratchTimer(deck);
        }
    } else {
        // Touch released
        if (NS4FX.searching[deck]) {
            NS4FX.searching[deck] = false;
        }
        NS4FX.startScratchTimer(deck);
    }
};

// The wheel that actually controls the scratching
// indexed by deck numbers starting at 1, so include an extra element
NS4FX.scratch_direction = [null, null, null, null, null]; // true == forward
NS4FX.scratch_accumulator = [0, 0, 0, 0, 0];
NS4FX.last_scratch_tick = [0, 0, 0, 0, 0];
NS4FX.wheelTurn = function(channel, _control, value, _status, group) {
    const deck = channel + 1;
    let direction;
    let newValue;
    if (value < 64) {
        direction = true;
    } else {
        direction = false;
    }

    // if the platter is spun fast enough, value will wrap past the 64 midpoint
    // but the platter will be spinning in the opposite direction we expect it
    // to be
    const delta = Math.abs(NS4FX.last_scratch_tick[deck] - value);
    if (NS4FX.scratch_direction[deck] !== null && NS4FX.scratch_direction[deck] !== direction && delta < 64) {
        direction = !direction;
    }

    if (direction) {
        newValue = value;
    } else {
        newValue = value - 128;
    }

    // detect searching the track
    if (NS4FX.searching[deck]) {
        let position = engine.getValue(group, "playposition");
        if (position <= 0) { position = 0; }
        if (position >= 1) { position = 1; }
        engine.setValue(group, "playposition", position + newValue * 0.0001);
        NS4FX.resetScratchTimer(deck, newValue);
        return;
    }

    // stop scratching if the wheel direction changes and the platter is not
    // being touched
    if (NS4FX.scratch_direction[deck] === null) {
        NS4FX.scratch_direction[deck] = direction;
    } else if (NS4FX.scratch_direction[deck] !== direction) {
        if (!NS4FX.touching[deck]) {
            NS4FX.scratchDisable(deck);
        }
        NS4FX.scratch_accumulator[deck] = 0;
    }

    NS4FX.last_scratch_tick[deck] = value;
    NS4FX.scratch_direction[deck] = direction;
    NS4FX.scratch_accumulator[deck] += Math.abs(newValue);

    // handle scratching
    if (engine.isScratching(deck)) {
        engine.scratchTick(deck, newValue); // Scratch!
        NS4FX.resetScratchTimer(deck, newValue);
    }
    // handle beat jumping
    else if (NS4FX.shift) {
        if (NS4FX.scratch_accumulator[deck] > 61) {
            NS4FX.scratch_accumulator[deck] -= 61;
            if (direction) { // forward
                engine.setParameter(group, "beatjump_1_forward", 1);
            } else {
                engine.setParameter(group, "beatjump_1_backward", 1);
            }
        }
    }
    // handle pitch bending
    else {
        engine.setValue(group, "jog", newValue * 0.1); // Pitch bend
    }
};

NS4FX.wheel = []; // initialized in the NS4FX.init() function
NS4FX.wheelToggle = function(channel, _control, value, _status, _group) {
    if (value !== 0x7F) { return; }
    if (NS4FX.shift) {
        NS4FX.elapsedToggle();
    } else {
        NS4FX.wheel[channel] = !NS4FX.wheel[channel];
        let on_off = 0x01;
        if (NS4FX.wheel[channel]) { on_off = 0x7F; }
        midi.sendShortMsg(0x90 | channel, 0x07, on_off);
    }
};

NS4FX.deckSwitch = function(channel, _control, value, _status, _group) {
    this.ignore_deck_switch = !this.ignore_deck_switch;

    if (!this.ignore_deck_switch) {
        return;
    }

    const deck = channel + 1;
    NS4FX.decks[deck].setActive(value === 0x7F);

    // change effects racks
    let left_side;
    if (NS4FX.decks[deck].active && (channel === 0x00 || channel === 0x02)) {
        NS4FX.effectUnit.deck1 = (deck === 1);
        left_side = true;
    } else if (NS4FX.decks[deck].active && (channel === 0x01 || channel === 0x03)) {
        NS4FX.effectUnit.deck2 = (deck === 2);
        left_side = false;
    }
    NS4FX.effectUnit.updateEffectOnDeckSwitch(left_side);

    // also zero vu meters if vu displays individual decks
    if (value === 0x7F && !displayVUFromBothDecks) {
        midi.sendShortMsg(0xB0, 0x1F, 0);
        midi.sendShortMsg(0xB1, 0x1F, 0);
        midi.sendShortMsg(0xB2, 0x1F, 0);
        midi.sendShortMsg(0xB3, 0x1F, 0);
    }
};

// zero vu meters when toggling pfl
NS4FX.pflToggle = function(_value, _group, _control) {
    midi.sendShortMsg(0xB0, 0x1F, 0);
    midi.sendShortMsg(0xB1, 0x1F, 0);
    midi.sendShortMsg(0xB2, 0x1F, 0);
    midi.sendShortMsg(0xB3, 0x1F, 0);
};

NS4FX.vuCallback = function(value, group, control) {
    if (displayVUFromBothDecks) {
        var level = value * 81;
        // In this mode, we use the main output meters.
        if (group === "[Main]") {
            if (control === "vu_meter_left") {
                if (engine.getValue(group, "peak_indicator_left")) {
                    level = 81;
                }
                // Send to the active meter on the left side (Deck 1 or 3).
                // Send to the active meter on the left side (Deck 1 or 3).
                const left_midi_chan = NS4FX.effectUnit.deck1 ? 0xB0 : 0xB2;
                midi.sendShortMsg(left_midi_chan, 0x1F, level);
            } else if (control === "vu_meter_right") {
                if (engine.getValue(group, "peak_indicator_right")) {
                    level = 81;
                }
                // Send to the active meter on the right side (Deck 2 or 4).
                const right_midi_chan = NS4FX.effectUnit.deck2 ? 0xB1 : 0xB3;
                midi.sendShortMsg(right_midi_chan, 0x1F, level);
            }
        }
    } else {
        // In this mode, we use the individual channel meters for the active decks.
        if (group.substring(0, 8) !== "[Channel" || !NS4FX.vu_levels[group]) {
            return;
        }

        // Store the latest left or right value
        if (control === "vu_meter_left") {
            NS4FX.vu_levels[group].left = value;
        } else if (control === "vu_meter_right") {
            NS4FX.vu_levels[group].right = value;
        }

        // Take the maximum of the left and right channels for the mono meter display
        const combined_value = Math.max(NS4FX.vu_levels[group].left, NS4FX.vu_levels[group].right);
        level = combined_value * 81;

        if (engine.getValue(group, "peak_indicator")) {
            level = 81;
        }

        const deckNum = parseInt(group.charAt(8));
        if (NS4FX.decks[deckNum].active) {
            const midiChan = 0xB0 + NS4FX.decks[deckNum].midi_chan;
            midi.sendShortMsg(midiChan, 0x1F, level);
        }
    }
};

NS4FX.setArrow = function(deckNumber, direction) {
    const midi_chan = NS4FX.decks[deckNumber].midi_chan;
    const upArrowNote = 0x09;
    const downArrowNote = 0x0A;

    // Turn both arrows off first to ensure a clean state
    midi.sendShortMsg(0x80 | midi_chan, upArrowNote, 0x00);
    midi.sendShortMsg(0x80 | midi_chan, downArrowNote, 0x00);

    if (direction === "up") {
        midi.sendShortMsg(0x90 | midi_chan, upArrowNote, 0x7F);
    } else if (direction === "down") {
        midi.sendShortMsg(0x90 | midi_chan, downArrowNote, 0x7F);
    }
};

NS4FX.updateBpmArrows = function(deckNumber) {
    let oppositeDeckNumber;
    // Determine the opposite deck for BPM comparison
    if (deckNumber === 1) {
        oppositeDeckNumber = 2;
    } else if (deckNumber === 2) {
        oppositeDeckNumber = 1;
    } else if (deckNumber === 3) {
        oppositeDeckNumber = 4;
    } else if (deckNumber === 4) {
        oppositeDeckNumber = 3;
    } else {
        return; // Should not happen
    }

    const deckGroup = `[Channel${deckNumber}]`;
    const oppositeDeckGroup = `[Channel${oppositeDeckNumber}]`;

    const deckBpm = engine.getValue(deckGroup, "bpm");
    const oppositeDeckBpm = engine.getValue(oppositeDeckGroup, "bpm");

    // Don't show arrows if either deck has no track loaded (bpm is 0 or null)
    if (!deckBpm || !oppositeDeckBpm) {
        NS4FX.setArrow(deckNumber, "off");
        return;
    }

    const roundedDeckBpm = Math.round(deckBpm * 10) / 10;
    const roundedOppositeDeckBpm = Math.round(oppositeDeckBpm * 10) / 10;

    // A rate_dir of -1.0 means "down" on the pitch slider increases the track's speed (BPM).
    const downIncreasesSpeed = (engine.getValue(deckGroup, "rate_dir") === -1.0);

    if (roundedDeckBpm < roundedOppositeDeckBpm) {
        // We need to increase BPM
        NS4FX.setArrow(deckNumber, downIncreasesSpeed ? "down" : "up");
    } else if (roundedDeckBpm > roundedOppositeDeckBpm) {
        // We need to decrease BPM
        NS4FX.setArrow(deckNumber, downIncreasesSpeed ? "up" : "down");
    } else {
        NS4FX.setArrow(deckNumber, "off");
    }
};

// track the state of the shift key
NS4FX.shift = false;
NS4FX.shiftToggle = function(_channel, control, value, _status, _group) {
    if (control === 0x20) {
        NS4FX.shift = value === 0x7F;
    }

    if (NS4FX.shift) {
        NS4FX.decks.shift();
        NS4FX.sampler_all.shift();
        NS4FX.effectUnit.shift();
        NS4FX.browse.shift();
        NS4FX.head_gain.shift();

        // reset the beat jump scratch accumulators
        NS4FX.scratch_accumulator[1] = 0;
        NS4FX.scratch_accumulator[2] = 0;
        NS4FX.scratch_accumulator[3] = 0;
        NS4FX.scratch_accumulator[4] = 0;

        console.warn(`[DEBUG] Shift mode activated, setting hotcue mode LEDs`);
        /*GlobalDecks.forEach(deck => {
            console.warn(`[DEBUG] Global deck number ${GlobalDecks.length}`);
            if (deck) {
                console.warn(`[DEBUG] Setting hotcue mode LED for deck ${deck.number}`);
                deck.hotcue_mode_button.SetLED(0x7F);
                deck.play_button.LedBlinkEnable(true);
            }
        });
        midi.sendShortMsg(0x94, 0x0F, 0x01);*/
        //midi: [0x94 + midi_chan, 0x0F], // MIDI address for Scratch Banks mode
    } else {
        NS4FX.decks.unshift();
        NS4FX.sampler_all.unshift();
        NS4FX.effectUnit.unshift();
        NS4FX.browse.unshift();
        NS4FX.head_gain.unshift();
    }
};

/********************
 * Helper functions *
 ********************/

function gotoNextHotcue(group) {
    var playPosition = engine.getValue(group, "playposition");
    var trackSamples = engine.getValue(group, "track_samples");

    if (trackSamples <= 0) {
        return;
    }

    // Convert normalized playposition to samples
    var currentSample = playPosition * trackSamples;

    var nextCue = -1;
    var nextCuePosition = Infinity;

    for (var i = 1; i <= 36; i++) {
        var cuePosition = engine.getValue(
            group,
            "hotcue_" + i + "_position"
        );

        // -1 means the hotcue isn't set
        if (cuePosition < 0) {
            continue;
        }

        if (cuePosition > currentSample &&
            cuePosition < nextCuePosition) {

            nextCuePosition = cuePosition;
            nextCue = i;
        }
    }

    if (nextCue !== -1) {
        engine.setValue(
            group,
            "hotcue_" + nextCue + "_gotoandplay",
            1
        );
    }
}

function gotoPreviousHotcue(group) {
    var playPosition = engine.getValue(group, "playposition");
    var trackSamples = engine.getValue(group, "track_samples");
    var sampleRate = engine.getValue(group, "track_samplerate");

    if (trackSamples <= 0 || sampleRate <= 0) {
        return;
    }

    // Tolerance in seconds
    var toleranceSeconds = 2;

    // Convert normalized playposition to samples
    var currentSample = playPosition * trackSamples;

    // Convert tolerance to samples
    var toleranceSamples = toleranceSeconds * sampleRate;

    var previousCue = -1;
    var previousCuePosition = -1;

    for (var i = 1; i <= 36; i++) {
        var cuePosition = engine.getValue(
            group,
            "hotcue_" + i + "_position"
        );

        // -1 means the hotcue isn't set
        if (cuePosition < 0) {
            continue;
        }

        // Ignore cues that are within the tolerance window
        // behind the current position.
        if (cuePosition < currentSample - toleranceSamples &&
            cuePosition > previousCuePosition) {

            previousCuePosition = cuePosition;
            previousCue = i;
        }
    }

    if (previousCue !== -1) {
        engine.setValue(
            group,
            "hotcue_" + previousCue + "_gotoandplay",
            1
        );
    } else {
        // No previous hotcue -> go to start
        engine.setValue(group, "playposition", 0);
    }
}

