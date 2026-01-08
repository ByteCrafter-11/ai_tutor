// Simple calculator logic (supports keyboard input)
document.addEventListener('DOMContentLoaded', () => {
  const numberButtons = Array.from(document.querySelectorAll('[data-number]'));
  const operationButtons = Array.from(document.querySelectorAll('[data-operation]'));
  const equalsButton = document.querySelector('[data-equals]');
  const deleteButton = document.querySelector('[data-delete]');
  const allClearButton = document.querySelector('[data-all-clear]');
  const previousText = document.querySelector('[data-previous]');
  const currentText = document.querySelector('[data-current]');

  let current = '0';
  let previous = '';
  let operation = undefined;
  let justComputed = false;

  function updateDisplay(){
    currentText.textContent = current;
    previousText.textContent = previous ? `${previous} ${operation || ''}` : '';
  }

  function appendNumber(num){
    if (justComputed) {
      current = '';
      justComputed = false;
    }
    if (num === '.' && current.includes('.')) return;
    if (current === '0' && num !== '.') current = num;
    else current = current + num;
  }

  function chooseOperation(op){
    if (current === '' && previous === '') return;
    if (previous !== ''){
      compute();
    }
    operation = op;
    previous = current.endsWith('.') ? current.slice(0,-1) : current;
    current = '';
  }

  function compute(){
    if (!operation || previous === '') return;
    const prev = parseFloat(previous);
    const curr = parseFloat(current || previous); // allow repeated equals
    if (isNaN(prev) || isNaN(curr)) return;
    let result;
    switch(operation){
      case '+': result = prev + curr; break;
      case '-': result = prev - curr; break;
      case '*': result = prev * curr; break;
      case '/':
        if (curr === 0){
          result = 'Error';
        } else {
          result = prev / curr;
        }
        break;
      default: return;
    }
    current = (result === 'Error') ? result : String(roundAccurately(result, 12));
    previous = '';
    operation = undefined;
    justComputed = true;
  }

  function roundAccurately(number, places){
    // avoid floating point artifacts
    const factor = Math.pow(10, places);
    return Math.round(number * factor) / factor;
  }

  function allClear(){
    current = '0';
    previous = '';
    operation = undefined;
  }

  function del(){
    if (justComputed){
      current = '0';
      justComputed = false;
      return;
    }
    current = current.length > 1 ? current.slice(0, -1) : '0';
  }

  // Button listeners
  numberButtons.forEach(button => {
    button.addEventListener('click', () => {
      appendNumber(button.textContent.trim());
      updateDisplay();
    });
  });

  operationButtons.forEach(button => {
    button.addEventListener('click', () => {
      chooseOperation(button.getAttribute('data-operation') || button.textContent.trim());
      updateDisplay();
    });
  });

  equalsButton.addEventListener('click', () => {
    compute();
    updateDisplay();
  });

  allClearButton.addEventListener('click', () => {
    allClear();
    updateDisplay();
  });

  deleteButton.addEventListener('click', () => {
    del();
    updateDisplay();
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
      appendNumber(e.key);
      updateDisplay();
    } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
      chooseOperation(e.key);
      updateDisplay();
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      compute();
      updateDisplay();
    } else if (e.key === 'Backspace') {
      del();
      updateDisplay();
    } else if (e.key.toLowerCase() === 'c') {
      allClear();
      updateDisplay();
    }
  });

  // initialize
  updateDisplay();
});