import { NeuralLayer, NeuralNetworkState } from '../types';

export class NeuralNetwork {
  inputCount: number;
  hiddenCount: number;
  outputCount: number;
  
  // Weights & Biases
  // ihWeights[hiddenIdx][inputIdx]
  ihWeights: number[][];
  hiddenBiases: number[];
  
  // hoWeights[outputIdx][hiddenIdx]
  hoWeights: number[][];
  outputBiases: number[];

  // Live state for scanning
  lastInputs: number[];
  lastHiddenActivations: number[];
  lastOutputs: number[];

  constructor(inputCount = 10, hiddenCount = 8, outputCount = 3) {
    this.inputCount = inputCount;
    this.hiddenCount = hiddenCount;
    this.outputCount = outputCount;

    this.ihWeights = [];
    this.hiddenBiases = [];
    for (let i = 0; i < hiddenCount; i++) {
      this.hiddenBiases.push((Math.random() - 0.5) * 2);
      const row: number[] = [];
      for (let j = 0; j < inputCount; j++) {
        row.push((Math.random() - 0.5) * 2);
      }
      this.ihWeights.push(row);
    }

    this.hoWeights = [];
    this.outputBiases = [];
    for (let i = 0; i < outputCount; i++) {
      this.outputBiases.push((Math.random() - 0.5) * 2);
      const row: number[] = [];
      for (let j = 0; j < hiddenCount; j++) {
        row.push((Math.random() - 0.5) * 2);
      }
      this.hoWeights.push(row);
    }

    this.lastInputs = new Array(inputCount).fill(0);
    this.lastHiddenActivations = new Array(hiddenCount).fill(0);
    this.lastOutputs = new Array(outputCount).fill(0);
  }

  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x));
  }

  private tanh(x: number): number {
    return Math.tanh(x);
  }

  feedForward(inputs: number[]): number[] {
    this.lastInputs = [...inputs];

    // Hidden layer activations
    const hiddenActivations: number[] = [];
    for (let h = 0; h < this.hiddenCount; h++) {
      let sum = this.hiddenBiases[h];
      for (let i = 0; i < this.inputCount; i++) {
        sum += (inputs[i] || 0) * this.ihWeights[h][i];
      }
      hiddenActivations.push(this.tanh(sum));
    }
    this.lastHiddenActivations = hiddenActivations;

    // Output layer activations
    const outputs: number[] = [];
    for (let o = 0; o < this.outputCount; o++) {
      let sum = this.outputBiases[o];
      for (let h = 0; h < this.hiddenCount; h++) {
        sum += hiddenActivations[h] * this.hoWeights[o][h];
      }
      // Output 0: Steering (-1 to 1) -> use tanh
      // Output 1: Acceleration (0 to 1) -> use sigmoid
      // Output 2: Action/Reproduce (0 to 1) -> use sigmoid
      if (o === 0) {
        outputs.push(this.tanh(sum));
      } else {
        outputs.push(this.sigmoid(sum));
      }
    }
    this.lastOutputs = outputs;

    return outputs;
  }

  mutate(rate: number): NeuralNetwork {
    const child = new NeuralNetwork(this.inputCount, this.hiddenCount, this.outputCount);

    // Copy & mutate input-hidden weights
    for (let h = 0; h < this.hiddenCount; h++) {
      child.hiddenBiases[h] = Math.random() < rate 
        ? this.hiddenBiases[h] + (Math.random() - 0.5) * 0.8
        : this.hiddenBiases[h];
      for (let i = 0; i < this.inputCount; i++) {
        child.ihWeights[h][i] = Math.random() < rate
          ? this.ihWeights[h][i] + (Math.random() - 0.5) * 0.8
          : this.ihWeights[h][i];
      }
    }

    // Copy & mutate hidden-output weights
    for (let o = 0; o < this.outputCount; o++) {
      child.outputBiases[o] = Math.random() < rate
        ? this.outputBiases[o] + (Math.random() - 0.5) * 0.8
        : this.outputBiases[o];
      for (let h = 0; h < this.hiddenCount; h++) {
        child.hoWeights[o][h] = Math.random() < rate
          ? this.hoWeights[o][h] + (Math.random() - 0.5) * 0.8
          : this.hoWeights[o][h];
      }
    }

    return child;
  }

  clone(): NeuralNetwork {
    return this.mutate(0);
  }

  getVisualState(): NeuralNetworkState {
    const inputLabels = [
      'مسافة الطعام/الفريسة 🥦🥩',
      'زاوية الهدف/الفريسة 🧭',
      'مسافة الخطر/العدو ⚠️',
      'زاوية الخطر/التهديد 📐',
      'مسافة التزاوج ❤️',
      'مستوى الطاقة ⚡',
      'السرعة الحالية 🚀',
      'ذاكرة الألم/الكوارث 🧠💥',
      'اتجاه الضرر السابق 🧭💥',
      'ذاكرة الشبع/المكافأة 🧠🍖'
    ];

    const outputLabels = [
      'التوجيه (يمين/يسار) 🔄',
      'التسارع (السرعة) ⏩',
      'أمر الانقسام/التكاثر 🧬'
    ];

    const layer1: NeuralLayer = {
      weights: this.ihWeights,
      biases: this.hiddenBiases,
      activations: this.lastHiddenActivations
    };

    const layer2: NeuralLayer = {
      weights: this.hoWeights,
      biases: this.outputBiases,
      activations: this.lastOutputs
    };

    return {
      inputLabels,
      outputLabels,
      inputActivations: this.lastInputs,
      hiddenActivations: this.lastHiddenActivations,
      outputActivations: this.lastOutputs,
      layers: [layer1, layer2]
    };
  }
}
