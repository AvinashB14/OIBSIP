(() => {
  const expressionDisplay = document.getElementById("expression-display");
  const currentDisplay = document.getElementById("current-display");
  const buttons = document.querySelectorAll(".btn");
  const operatorButtons = document.querySelectorAll("[data-operator]");

  const state = {
    currentInput: "0",
    previousInput: null,
    operator: null,
    shouldResetCurrent: false,
    justEvaluated: false,
    errorMessage: null,
    expressionText: "",
  };

  function formatResult(value) {
    if (!Number.isFinite(value)) {
      return null;
    }
    const normalized = parseFloat(value.toPrecision(12));
    return String(Object.is(normalized, -0) ? 0 : normalized);
  }

  function calculate(firstOperand, operator, secondOperand) {
    const a = parseFloat(firstOperand);
    const b = parseFloat(secondOperand);

    if (Number.isNaN(a) || Number.isNaN(b)) {
      return { error: "Invalid input" };
    }

    let result;
    switch (operator) {
      case "+":
        result = a + b;
        break;
      case "−":
        result = a - b;
        break;
      case "×":
        result = a * b;
        break;
      case "÷":
        if (b === 0) {
          return { error: "Cannot divide by zero" };
        }
        result = a / b;
        break;
      default:
        return { error: "Unknown operator" };
    }

    const formatted = formatResult(result);
    if (formatted === null) {
      return { error: "Result out of range" };
    }

    return { value: formatted };
  }

  function updateDisplay() {
    expressionDisplay.textContent = state.expressionText;

    if (state.errorMessage) {
      currentDisplay.textContent = state.errorMessage;
      currentDisplay.classList.add("display__current--error");
    } else {
      currentDisplay.textContent = state.currentInput;
      currentDisplay.classList.remove("display__current--error");
    }

    operatorButtons.forEach((btn) => {
      const isActive =
        !state.errorMessage &&
        state.shouldResetCurrent &&
        state.operator === btn.dataset.operator;
      btn.classList.toggle("is-active", isActive);
    });
  }

  function clearAll() {
    state.currentInput = "0";
    state.previousInput = null;
    state.operator = null;
    state.shouldResetCurrent = false;
    state.justEvaluated = false;
    state.errorMessage = null;
    state.expressionText = "";
    updateDisplay();
  }

  function handleNumber(digit) {
    if (state.errorMessage) {
      clearAll();
    }

    if (state.justEvaluated) {
      state.currentInput = digit;
      state.expressionText = "";
      state.shouldResetCurrent = false;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }

    if (state.shouldResetCurrent) {
      state.currentInput = digit;
      state.shouldResetCurrent = false;
      updateDisplay();
      return;
    }

    if (state.currentInput === "0") {
      state.currentInput = digit;
    } else if (state.currentInput.length < 16) {
      state.currentInput += digit;
    }

    updateDisplay();
  }

  function handleDecimal() {
    if (state.errorMessage) {
      clearAll();
    }

    if (state.justEvaluated) {
      state.currentInput = "0.";
      state.expressionText = "";
      state.shouldResetCurrent = false;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }

    if (state.shouldResetCurrent) {
      state.currentInput = "0.";
      state.shouldResetCurrent = false;
      updateDisplay();
      return;
    }

    if (!state.currentInput.includes(".")) {
      state.currentInput += ".";
      updateDisplay();
    }
  }

  function handleOperator(nextOperator) {
    if (state.errorMessage) {
      return;
    }

    if (state.operator !== null && state.shouldResetCurrent) {
      state.operator = nextOperator;
      state.expressionText = `${state.previousInput} ${nextOperator}`;
      updateDisplay();
      return;
    }

    if (state.previousInput !== null && state.operator !== null) {
      const outcome = calculate(state.previousInput, state.operator, state.currentInput);
      if (outcome.error) {
        state.expressionText = `${state.previousInput} ${state.operator} ${state.currentInput}`;
        state.errorMessage = outcome.error;
        state.previousInput = null;
        state.operator = null;
        state.shouldResetCurrent = true;
        state.justEvaluated = false;
        updateDisplay();
        return;
      }

      state.currentInput = outcome.value;
      state.previousInput = outcome.value;
    } else {
      state.previousInput = state.currentInput;
    }

    state.operator = nextOperator;
    state.shouldResetCurrent = true;
    state.justEvaluated = false;
    state.expressionText = `${state.previousInput} ${nextOperator}`;
    updateDisplay();
  }

  function handleEquals() {
    if (state.errorMessage || state.previousInput === null || state.operator === null) {
      return;
    }

    const expression = `${state.previousInput} ${state.operator} ${state.currentInput}`;
    const outcome = calculate(state.previousInput, state.operator, state.currentInput);

    if (outcome.error) {
      state.expressionText = expression;
      state.errorMessage = outcome.error;
      state.previousInput = null;
      state.operator = null;
      state.shouldResetCurrent = true;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }

    state.expressionText = `${expression} =`;
    state.currentInput = outcome.value;
    state.previousInput = null;
    state.operator = null;
    state.shouldResetCurrent = true;
    state.justEvaluated = true;
    updateDisplay();
  }

  function handleBackspace() {
    if (state.errorMessage) {
      clearAll();
      return;
    }

    if (state.operator !== null && state.shouldResetCurrent) {
      return;
    }

    if (state.justEvaluated) {
      state.expressionText = "";
      state.justEvaluated = false;
      state.shouldResetCurrent = false;
    }

    if (state.currentInput.length <= 1 || (state.currentInput.length === 2 && state.currentInput.startsWith("-"))) {
      state.currentInput = "0";
    } else {
      state.currentInput = state.currentInput.slice(0, -1);
    }

    updateDisplay();
  }

  function handleAction(action) {
    switch (action) {
      case "clear":
        clearAll();
        break;
      case "backspace":
        handleBackspace();
        break;
      case "decimal":
        handleDecimal();
        break;
      case "equals":
        handleEquals();
        break;
      default:
        break;
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.number !== undefined) {
        handleNumber(button.dataset.number);
      } else if (button.dataset.operator !== undefined) {
        handleOperator(button.dataset.operator);
      } else if (button.dataset.action !== undefined) {
        handleAction(button.dataset.action);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    const { key } = event;

    if (key >= "0" && key <= "9") {
      handleNumber(key);
      return;
    }

    switch (key) {
      case ".":
        handleDecimal();
        break;
      case "+":
        handleOperator("+");
        break;
      case "-":
        handleOperator("−");
        break;
      case "*":
        handleOperator("×");
        break;
      case "/":
        event.preventDefault();
        handleOperator("÷");
        break;
      case "Enter":
      case "=":
        event.preventDefault();
        handleEquals();
        break;
      case "Backspace":
        handleBackspace();
        break;
      case "Escape":
      case "c":
      case "C":
        clearAll();
        break;
      default:
        break;
    }
  });

  updateDisplay();
})();
