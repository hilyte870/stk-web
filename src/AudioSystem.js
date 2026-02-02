export class AudioSystem {
    constructor() {
        this.ctx = null;
        this.engineOsc = null;
        this.engineGain = null;
        this.started = false;
    }

    init() {
        if (this.started) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();

        // Engine sound
        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineGain = this.ctx.createGain();

        this.lowPass = this.ctx.createBiquadFilter();
        this.lowPass.type = 'lowpass';
        this.lowPass.frequency.value = 500;

        this.engineOsc.connect(this.lowPass);
        this.lowPass.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);

        this.engineGain.gain.value = 0;
        this.engineOsc.start();
        this.started = true;
    }

    updateEngine(speed, isAccelerating) {
        if (!this.started) return;

        const basePitch = 40;
        const pitchRange = 160;
        const pitch = basePitch + (speed / 100) * pitchRange + (isAccelerating ? 20 : 0);

        this.engineOsc.frequency.setTargetAtTime(pitch, this.ctx.currentTime, 0.1);

        const volume = 0.1 + (speed / 100) * 0.2;
        this.engineGain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
        this.lowPass.frequency.setTargetAtTime(500 + (speed / 100) * 2000, this.ctx.currentTime, 0.1);
    }
}
