// Estado do Jogo
let gameState = {
    production: 0,
    targetProduction: 10000,
    environmentImpact: 0,
    funds: 150,
    clickImpact: 1.0,
    autoProd: 0,
    autoEnvImpact: 0
};

// Custos dos Upgrades
const costs = {
    irrigation: 50,
    fertilizer: 150,
    reforest: 100,
    solar: 200
};

// Elementos do DOM
const prodDisplay = document.getElementById('prod-display');
const prodBar = document.getElementById('prod-bar');
const envDisplay = document.getElementById('env-display');
const envBar = document.getElementById('env-bar');
const fundsDisplay = document.getElementById('funds-display');

const harvestBtn = document.getElementById('harvest-btn');
const upIrrigation = document.getElementById('up-irrigation');
const upFertilizer = document.getElementById('up-fertilizer');
const upReforest = document.getElementById('up-reforest');
const upSolar = document.getElementById('up-solar');

const overlay = document.getElementById('overlay');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const restartBtn = document.getElementById('restart-btn');

// Atualizar Interface
function updateUI() {
    prodDisplay.innerText = `${Math.floor(gameState.production)} / ${gameState.targetProduction} toneladas`;
    let prodPercent = (gameState.production / gameState.targetProduction) * 100;
    prodBar.style.width = `${Math.min(prodPercent, 100)}%`;

    envDisplay.innerText = `${Math.max(0, Math.floor(gameState.environmentImpact))}%`;
    envBar.style.width = `${Math.min(Math.max(gameState.environmentImpact, 0), 100)}%`;

    fundsDisplay.innerText = `$${Math.floor(gameState.funds)}`;

    // Botões habilitados/desabilitados por falta de dinheiro
    upIrrigation.disabled = gameState.funds < costs.irrigation;
    upFertilizer.disabled = gameState.funds < costs.fertilizer;
    upReforest.disabled = gameState.funds < costs.reforest;
    upSolar.disabled = gameState.funds < costs.solar;

    checkGameConditions();
}

// Lógica de Clique (Colheita Manual)
harvestBtn.addEventListener('click', () => {
    gameState.production += 10;
    gameState.environmentImpact += gameState.clickImpact;
    gameState.funds += 20; // Venda da colheita gera EcoMoedas
    updateUI();
});

// Upgrades
upIrrigation.addEventListener('click', () => {
    if (gameState.funds >= costs.irrigation) {
        gameState.funds -= costs.irrigation;
        gameState.clickImpact = Math.max(0.1, gameState.clickImpact - 0.1);
        costs.irrigation = Math.floor(costs.irrigation * 1.3); // Aumenta o custo para a próxima compra
        upIrrigation.previousElementSibling.querySelector('span').innerText = `Custo: $${costs.irrigation} | Reduz impacto do clique em 0.1%`;
        updateUI();
    }
});

upFertilizer.addEventListener('click', () => {
    if (gameState.funds >= costs.fertilizer) {
        gameState.funds -= costs.fertilizer;
        gameState.autoProd += 10;
        gameState.autoEnvImpact += 10; // Fertilize convencional polui mais com o tempo
        costs.fertilizer = Math.floor(costs.fertilizer * 1.4);
        upFertilizer.previousElementSibling.querySelector('span').innerText = `Custo: $${costs.fertilizer} | Produção Automática: +10/s (+1% Impacto/s)`;
        updateUI();
    }
});

upReforest.addEventListener('click', () => {
    if (gameState.funds >= costs.reforest) {
        gameState.funds -= costs.reforest;
        gameState.environmentImpact = Math.max(0, gameState.environmentImpact - 15);
        // Ação imediata, custo fixo ou ligeiramente progressivo
        updateUI();
    }
});

upSolar.addEventListener('click', () => {
    if (gameState.funds >= costs.solar) {
        gameState.funds -= costs.solar;
        gameState.autoProd += 50; // Produção alta e sem impacto ambiental!
        costs.solar = Math.floor(costs.solar * 1.5);
        upSolar.previousElementSibling.querySelector('span').innerText = `Custo: $${costs.solar} | Produção Automática limpa: +50/s (Sem impacto!)`;
        updateUI();
    }
});

// Loop do Jogo (Acontece a cada 1 segundo)
setInterval(() => {
    if (gameState.production < gameState.targetProduction && gameState.environmentImpact < 100) {
        gameState.production += gameState.autoProd;
        gameState.environmentImpact += gameState.autoEnvImpact;
        
        // Gera renda passiva proporcional à produção automática ativa
        if(gameState.autoProd > 0) {
            gameState.funds += (gameState.autoProd * 0.2); 
        }
        
        updateUI();
    }
}, 1000);

// Verificar Vitória ou Derrota
function checkGameConditions() {
    if (gameState.environmentImpact >= 100) {
        endGame(false, "Fim de Jogo! O impacto ambiental atingiu 100%. A terra ficou infértil e os recursos esgotaram por falta de práticas sustentáveis.");
    } else if (gameState.production >= gameState.targetProduction) {
        endGame(true, "Parabéns! Você alcançou a meta de produção de forma sustentável, mantendo o equilíbrio do ecossistema para as próximas gerações!");
    }
}

function endGame(isWin, message) {
    modalTitle.innerText = isWin ? "Vitória Sustentável! 🎉" : "Crise Ambiental! 🍂";
    modalText.innerText = message;
    overlay.classList.remove('hidden');
}

// Reiniciar Jogo
restartBtn.addEventListener('click', () => {
    gameState.production = 0;
    gameState.environmentImpact = 0;
    gameState.funds = 100;
    gameState.clickImpact = 1.0;
    gameState.autoProd = 0;
    gameState.autoEnvImpact = 0;
    
    costs.irrigation = 50;
    costs.fertilizer = 150;
    costs.solar = 300;

    // Resetar textos dos upgrades na interface
    upIrrigation.previousElementSibling.querySelector('span').innerText = `Custo: $50 | Reduz impacto do clique em 0.1%`;
    upFertilizer.previousElementSibling.querySelector('span').innerText = `Custo: $150 | Produção Automática: +20/s (+2% Impacto/s)`;
    upSolar.previousElementSibling.querySelector('span').innerText = `Custo: $300 | Produção Automática limpa: +50/s (Sem impacto!)`;

    overlay.classList.add('hidden');
    updateUI();
});

// Inicialização
updateUI();