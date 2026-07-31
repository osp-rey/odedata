document.addEventListener("DOMContentLoaded", () => {
  function createEl(tag, classes) {
    const el = document.createElement(tag);
    el.classList.add(classes.split(" "));

    return el;
  }
  class ODeData {
    constructor(selector, target, options) {
      this.input =
        typeof selector === "string"
          ? document.querySelector(selector)
          : selector;
      this.isLoad = false;
      this.apiKey = "";
      this.target = target;
      this.select = createEl("div", "osprey-select");
      this.selectBody = createEl("div", "osprey-select-body");
      this.items = [];
      this.options = options;

      if (!this.input) {
        console.error("Not valid selector");
        return;
      }

      this.init();
    }

    init() {
      this.change();
      this.createWrap();

      this.select.addEventListener("click", (e) => e.stopPropagation());

      document.addEventListener("click", () => {
        this.hide();
      });
    }
    createWrap() {
      this.input.parentNode.insertBefore(this.select, this.input);
      this.select.appendChild(this.input);
      this.select.appendChild(this.selectBody);
    }
    createBody() {
      if (this.items.length === 0) {
        this.hide();
        return;
      }
      this.selectBody.innerHTML = "";
      this.items.forEach((itemData) => {
        const itemEl = createEl("div", "osprey-select-item");
        const value = this.options && this.options.data ? itemData[this.options.data][this.options.dataField] : itemData.value;

        itemEl.textContent = value;

        itemEl.addEventListener("click", () => {
          this.changeItem(value);
        });

        this.selectBody.appendChild(itemEl);
      });
      this.select.classList.add("_open");
    }

    change() {
      let timeout;

      this.input.addEventListener("input", (e) => {
        clearTimeout(timeout);
        const value = e.target.value.trim();

        if (value.length && !this.isLoad) {
          timeout = setTimeout(() => {
            this.getItems(e.target.value);
          }, 800);
        } else {
          this.items = [];
          this.hide();
        }
      });
      this.input.addEventListener("focus", (e) => {
        this.hideAll();
      })
    }
    changeItem(value) {
      this.input.value = value;
      this.hide();
    }
    hideAll() {
      const selects = document.querySelectorAll(".osprey-select");

      if (selects.length) {
        selects.forEach(s => s.classList.remove("_open"))
      }
    }
    hide() {
      this.select.classList.remove("_open");

      setTimeout(() => {
        this.items = [];
        this.selectBody.innerHTML = 0;
      }, 300);
    }
    async getItems(query) {
      this.isLoad = true;
      try {
        const queryUrl = `https://suggestions.dadata.ru/suggestions/api/4_1/rs/suggest/address`;

        const options = {
          method: "POST",
          mode: "cors",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: "Token " + this.apiKey,
          },
          body: JSON.stringify({
            query: query,
            from_bound: { value: this.target },
            to_bound: { value: this.target },
            count: 10,
          }),
        };

        const res = await fetch(queryUrl, options);
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await res.json();

        this.items = data.suggestions;
        this.createBody();
        this.isLoad = false;
      } catch (e) {
        console.error(e);
        this.isLoad = false;
      }
    }
  }

  function handler() {
    const inputCity = document.querySelector(".city-input");

    if (inputCity) {
      const deDataCity = new ODeData(inputCity, "city", {
        data: "data",
        dataField: "city"
      });
    }

    const inputAddress = document.querySelector(".address-input");

    if (inputAddress) {
      const deDataCity = new ODeData(inputAddress, "address");
    }
  }

  handler();
});
