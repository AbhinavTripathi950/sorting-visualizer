"use strict";

// Global variables for performance tracking
let comparisonCount = 0;
let swapCount = 0;
let startTime = 0;
let isSoundEnabled = true;
let isComparisonMode = false;

// Global start time for comparison mode
window.startTime = 0;

// Theme management
const initTheme = () => {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
};

const toggleTheme = () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
};

const updateThemeIcon = (theme) => {
  const icon = document.getElementById('theme-icon');
  if (theme === 'dark') {
    icon.className = 'fa fa-sun-o';
  } else {
    icon.className = 'fa fa-moon-o';
  }
};

// Sound management
const toggleSound = () => {
  isSoundEnabled = !isSoundEnabled;
  const soundToggle = document.getElementById('sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  
  if (isSoundEnabled) {
    soundToggle.classList.remove('muted');
    soundIcon.className = 'fa fa-volume-up';
  } else {
    soundToggle.classList.add('muted');
    soundIcon.className = 'fa fa-volume-off';
  }
  
  localStorage.setItem('soundEnabled', isSoundEnabled);
};

const initSound = () => {
  const savedSound = localStorage.getItem('soundEnabled');
  if (savedSound !== null) {
    isSoundEnabled = savedSound === 'true';
    if (!isSoundEnabled) {
      document.getElementById('sound-toggle').classList.add('muted');
      document.getElementById('sound-icon').className = 'fa fa-volume-off';
    }
  }
};

const playSound = (frequency = 440, duration = 100) => {
  if (!isSoundEnabled) return;
  
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
  } catch (error) {
    console.log('Audio not supported');
  }
};

// Comparison mode management
const toggleComparisonMode = () => {
  isComparisonMode = !isComparisonMode;
  const compareToggle = document.getElementById('compare-toggle');
  const comparisonMode = document.getElementById('comparison-mode');
  const singleMode = document.getElementById('single-mode');
  const customDataSection = document.getElementById('custom-data-section');
  
  if (isComparisonMode) {
    compareToggle.classList.add('active');
    comparisonMode.style.display = 'block';
    singleMode.style.display = 'none';
    customDataSection.style.display = 'none';
  } else {
    compareToggle.classList.remove('active');
    comparisonMode.style.display = 'none';
    singleMode.style.display = 'block';
    customDataSection.style.display = 'block';
  }
};

// Custom data management
const loadCustomData = () => {
  const input = document.getElementById('custom-data');
  const data = input.value.trim();
  
  if (!data) {
    alert('Please enter some numbers separated by commas');
    return;
  }
  
  try {
    const numbers = data.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num));
    
    if (numbers.length === 0) {
      alert('Please enter valid numbers');
      return;
    }
    
    if (numbers.length > 100) {
      alert('Maximum 100 numbers allowed');
      return;
    }
    
    renderCustomArray(numbers);
    playSound(523, 200); // C note
  } catch (error) {
    alert('Invalid input format. Please use numbers separated by commas');
  }
};

const renderCustomArray = (numbers) => {
  clearScreen();
  const arrayNode = document.querySelector(".array");
  
  for (const element of numbers) {
    const node = document.createElement("div");
    node.className = "cell";
    node.setAttribute("value", String(element));
    node.style.height = `${3.8 * element}px`;
    arrayNode.appendChild(node);
  }
  
  resetMetrics();
};

const loadPresetData = (preset) => {
  let numbers = [];
  
  switch (preset) {
    case 'nearly-sorted':
      numbers = [1, 2, 4, 3, 5, 6, 8, 7, 9, 10];
      break;
    case 'reverse-sorted':
      numbers = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      break;
    case 'duplicates':
      numbers = [5, 2, 8, 5, 1, 9, 2, 8, 3, 5];
      break;
    case 'small-range':
      numbers = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3];
      break;
  }
  
  document.getElementById('custom-data').value = numbers.join(', ');
  renderCustomArray(numbers);
};

// Algorithm comparison
const startComparison = async () => {
  const algo1 = document.querySelector('.compare-algo-1').value;
  const algo2 = document.querySelector('.compare-algo-2').value;
  
  if (algo1 === algo2) {
    alert('Please select different algorithms for comparison');
    return;
  }
  
  // Generate same data for both algorithms
  const sizeValue = Number(document.querySelector(".size-menu").value) || 20;
  const data = await randomList(sizeValue);
  
  // Render arrays
  renderComparisonArray('array-1', data);
  renderComparisonArray('array-2', [...data]);
  
  // Start algorithms simultaneously
  const speedValue = Number(document.querySelector(".speed-menu").value) || 1;
  
  // Set global start time for comparison
  window.startTime = Date.now();
  
  const algorithm1 = new sortAlgorithms(speedValue, '#array-1', 'metrics-1');
  const algorithm2 = new sortAlgorithms(speedValue, '#array-2', 'metrics-2');
  
  // Reset metrics for comparison
  resetComparisonMetrics();
  
  // Run algorithms
  const promises = [];
  if (algo1 === '1') promises.push(algorithm1.BubbleSort());
  if (algo1 === '2') promises.push(algorithm1.SelectionSort());
  if (algo1 === '3') promises.push(algorithm1.InsertionSort());
  if (algo1 === '4') promises.push(algorithm1.MergeSort());
  if (algo1 === '5') promises.push(algorithm1.QuickSort());
  
  if (algo2 === '1') promises.push(algorithm2.BubbleSort());
  if (algo2 === '2') promises.push(algorithm2.SelectionSort());
  if (algo2 === '3') promises.push(algorithm2.InsertionSort());
  if (algo2 === '4') promises.push(algorithm2.MergeSort());
  if (algo2 === '5') promises.push(algorithm2.QuickSort());
  
  await Promise.all(promises);
};

const renderComparisonArray = (arrayId, data) => {
  const arrayNode = document.getElementById(arrayId);
  arrayNode.innerHTML = '';
  
  for (const element of data) {
    const node = document.createElement("div");
    node.className = "cell";
    node.setAttribute("value", String(element));
    node.style.height = `${(180 / Math.max(...data)) * element}px`;
    node.style.width = `${400 / data.length}px`;
    arrayNode.appendChild(node);
  }
};

const resetComparisonMetrics = () => {
  const metrics1 = document.getElementById('metrics-1');
  const metrics2 = document.getElementById('metrics-2');
  
  metrics1.innerHTML = '<span>Comparisons: 0</span><span>Swaps: 0</span><span>Time: 0ms</span>';
  metrics2.innerHTML = '<span>Comparisons: 0</span><span>Swaps: 0</span><span>Time: 0ms</span>';
};

// Performance metrics
const resetMetrics = () => {
  comparisonCount = 0;
  swapCount = 0;
  updateMetricsDisplay();
};

const updateMetricsDisplay = () => {
  document.getElementById('comparison-count').textContent = comparisonCount;
  document.getElementById('swap-count').textContent = swapCount;
  
  if (startTime > 0) {
    const elapsedTime = Date.now() - startTime;
    document.getElementById('execution-time').textContent = `${elapsedTime}ms`;
  }
};

const start = async () => {
  if (isComparisonMode) {
    await startComparison();
    return;
  }
  
  let algoValue = Number(document.querySelector(".algo-menu").value);
  let speedValue = Number(document.querySelector(".speed-menu").value);

  if (speedValue === 0) {
    speedValue = 1;
  }
  if (algoValue === 0) {
    alert("No Algorithm Selected");
    return;
  }

  // Reset metrics
  resetMetrics();
  startTime = Date.now();

  let algorithm = new sortAlgorithms(speedValue);
  if (algoValue === 1) await algorithm.BubbleSort();
  if (algoValue === 2) await algorithm.SelectionSort();
  if (algoValue === 3) await algorithm.InsertionSort();
  if (algoValue === 4) await algorithm.MergeSort();
  if (algoValue === 5) await algorithm.QuickSort();
  
  // Final metrics update
  updateMetricsDisplay();
  playSound(659, 300); // E note for completion
};

const RenderScreen = async () => {
  let algoValue = Number(document.querySelector(".algo-menu").value);
  await RenderList();
  resetMetrics();
};

const RenderList = async () => {
  let sizeValue = Number(document.querySelector(".size-menu").value);
  await clearScreen();

  let list = await randomList(sizeValue);
  const arrayNode = document.querySelector(".array");
  console.log(arrayNode);
  console.log(list);
  for (const element of list) {
    const node = document.createElement("div");
    node.className = "cell";
    node.setAttribute("value", String(element));
    node.style.height = `${3.8 * element}px`;
    arrayNode.appendChild(node);
  }
};

const RenderArray = async (sorted) => {
  let sizeValue = Number(document.querySelector(".size-menu").value);
  await clearScreen();

  let list = await randomList(sizeValue);
  if (sorted) list.sort((a, b) => a - b);

  const arrayNode = document.querySelector(".array");
  const divnode = document.createElement("div");
  divnode.className = "s-array";

  for (const element of list) {
    const dnode = document.createElement("div");
    dnode.className = "s-cell";
    dnode.innerText = element;
    divnode.appendChild(dnode);
  }
  arrayNode.appendChild(divnode);
};

const randomList = async (Length) => {
  let list = new Array();
  let lowerBound = 1;
  let upperBound = 100;

  for (let counter = 0; counter < Length; ++counter) {
    let randomNumber = Math.floor(
      Math.random() * (upperBound - lowerBound + 1) + lowerBound
    );
    list.push(parseInt(randomNumber));
  }
  return list;
};

const clearScreen = async () => {
  document.querySelector(".array").innerHTML = "";
};

const response = () => {
  let Navbar = document.querySelector(".navbar");
  if (Navbar.className === "navbar") {
    Navbar.className += " responsive";
  } else {
    Navbar.className = "navbar";
  }
};

// Event listeners
document.querySelector(".icon").addEventListener("click", response);
document.querySelector(".start").addEventListener("click", start);
document.querySelector(".size-menu").addEventListener("change", RenderScreen);
document.querySelector(".algo-menu").addEventListener("change", RenderScreen);
document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
document.getElementById("sound-toggle").addEventListener("click", toggleSound);
document.getElementById("compare-toggle").addEventListener("click", toggleComparisonMode);
document.getElementById("load-custom-data").addEventListener("click", loadCustomData);
document.getElementById("start-comparison").addEventListener("click", startComparison);

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    loadPresetData(btn.dataset.preset);
  });
});

// Initialize theme and render screen on load
window.onload = () => {
  initTheme();
  initSound();
  RenderScreen();
};

// Export for use in other files
window.updateMetrics = {
  incrementComparisons: () => { 
    comparisonCount++; 
    updateMetricsDisplay();
    playSound(440, 50); // A note for comparison
  },
  incrementSwaps: () => { 
    swapCount++; 
    updateMetricsDisplay();
    playSound(330, 100); // E note for swap
  }
};
