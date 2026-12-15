//Provided by 利用者:リュウビスイギリア連合共和王国

(function(){
    const style = document.createElement("style");
    style.textContent = `
.custom-textarea {
box-sizing: border-box;
width: 300px;
min-height: 44px;
padding: 8px;
border: 2px solid #333333;
border-radius: 6px;
background-color: #ffffcc;
color: #222222;
font-size: 16px;
font-family: sans-serif;
resize: vertical;
overflow-wrap: anywhere;
}

.custom-submit {
padding: 8px 18px;
border: 1px solid #333333;
border-radius: 6px;
background-color: #eeeeee;
color: #222222;
cursor: pointer;
font-size: 15px;
}

.custom-submit:hover {
background-color: #dddddd;
}
`;
    document.head.appendChild(style);
    function createInput(config) {
        const field = document.getElementById(config.fieldId);
        const submitArea = document.getElementById(config.submitId);
        const result = document.getElementById(config.resultId);
        if (!field || !submitArea || !result) {
            return;
        }
        const input = document.createElement("textarea");    
        input.className = "custom-textarea";
        input.placeholder = config.placeholder;
        input.rows = 1;
        input.wrap = "soft";
        const button = document.createElement("button");    
        button.type = "button";
        button.className = "custom-submit";
        button.textContent = "送信";
        field.appendChild(input);
        submitArea.appendChild(button);
        input.addEventListener("input", function () {
            input.value = input.value.replace(config.invalidCharacters,"");
        });
        button.addEventListener("click", function () {
            const inputValue = input.value;
            window.wikiInputValues[config.name] = inputValue;
            result.textContent = "入力内容：" + inputValue;
        });
    }
    window.wikiInputValues = window.wikiInputValues || {};
    createInput({
        name: "number",
        fieldId: "number-field",
        submitId: "number-submit",
        resultId: "number-result",
        placeholder: "半角数字を入力",
        invalidCharacters: /[^0-9]/g
    });
    createInput({
        name: "code",
        fieldId: "code-field",
        submitId: "code-submit",
        resultId: "code-result",
        placeholder: "英字と半角数字を入力",
        invalidCharacters: /[^A-Za-z0-9]/g
    });
})();

(function () {
    function makeNumberInput(id, placeholder) {
        const area = document.getElementById(id);
        if (!area) return null;
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.placeholder = placeholder;
        input.className = "currency-input";
        area.appendChild(input);
        return input;
    }
    const aCount = makeNumberInput(
        "currency-a-count", "Aの枚数"
    );
    const aYen = makeNumberInput(
        "currency-a-yen", "円"
    );
    const bCount = makeNumberInput(
        "currency-b-count", "Bの枚数"
    );
    const bYen = makeNumberInput(
        "currency-b-yen", "円"
    );
    const targetB = makeNumberInput(
        "currency-target", "交換するBの枚数"
    );
    const result = document.getElementById("currency-result");
    if (!aCount || !aYen ||!bCount || !bYen ||!targetB || !result) {
        return;
    }
    let initialA=document.getElementById("initial-a");
    if(initialA.textContent!=""){
        let initial=initialA.textContent.split(":");
        aCount.value=initial[1]?initial[0]:1;
        aYen.value=initial[1]||initial[0];
    }
    const style = document.createElement("style");
    style.textContent = `
.currency-input {
width: 120px;
padding: 7px;
border: 1px solid #555;
border-radius: 5px;
font-size: 16px;
}`;
    document.head.appendChild(style);
    function calculate() {
        const A = Number(aCount.value);
        const A_yen = Number(aYen.value);
        const B = Number(bCount.value);
        const B_yen = Number(bYen.value);
        const target = Number(targetB.value);
        const inputs = [
            aCount, aYen, bCount, bYen, targetB
        ];    
        if (inputs.some(input =>input.value.trim() === "" ||!Number.isFinite(Number(input.value)))) {
            result.textContent = "すべて入力してください";
            return;
        }
        if (A <= 0 || A_yen <= 0 || B <= 0 || B_yen < 0) {
            result.textContent = "設定値を確認してください";
            return;
        }        
        if (target < 0) {
            result.textContent = "枚数は0以上にしてください";
            return;
        }
        const answer =target * B_yen / B * A / A_yen;
        result.textContent ="必要な貨幣A：" + answer + "枚";
    }
    const inputs = [
        aCount, aYen, bCount, bYen, targetB
    ];
    inputs.forEach(input => {
        input.addEventListener("input", calculate);
    });
    calculate();
})();
