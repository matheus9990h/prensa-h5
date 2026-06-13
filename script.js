// ================================================
//  CENTRAL DE MONITORAMENTO — PRENSA-H5
//  script.js — Lógica de Interoperabilidade
// ================================================

// --- VARIÁVEIS GLOBAIS: mapeamento dos elementos do DOM ---
const displayPressao  = document.getElementById('display-pressao');
const spinner         = document.getElementById('spinner');
const barraFill       = document.getElementById('barra-fill');
const alertaErro      = document.getElementById('alerta-erro');
const mensagemErro    = document.getElementById('mensagem-erro');
const badgeStatus     = document.getElementById('badge-status');
const btnSincronizar  = document.getElementById('btn-sincronizar');
const ultimaLeitura   = document.getElementById('ultima-leitura');

// Fator de conversão: transforma o campo `id` da API em BAR
const FATOR_PRESSAO = 2.4;

// Limite crítico (acima disso a barra fica vermelha)
const LIMITE_CRITICO = 70;

// ================================================
//  FUNÇÃO PRINCIPAL: monitorarPressao()
// ================================================
async function monitorarPressao() {

  // ---------------------------------------------------
  // FASE 1 — PREPARAÇÃO
  // Ativa loading, esconde erros anteriores e reduz
  // a opacidade do display para indicar atualização.
  // ---------------------------------------------------
  spinner.classList.remove('d-none');
  alertaErro.classList.add('d-none');
  btnSincronizar.disabled = true;

  displayPressao.classList.remove('online', 'offline');
  displayPressao.classList.add('carregando');

  badgeStatus.textContent   = 'AGUARDANDO';
  badgeStatus.className     = 'badge badge-offline';

  // ---------------------------------------------------
  // FASE 2 — A REQUISIÇÃO
  // Busca os dados na API com fetch + async/await.
  //
  // Para testar o SUCESSO, mantenha a URL abaixo.
  // Para testar a FALHA, troque por uma URL inválida:
  //   const URL_API = 'https://api.inexistente.com/pressao';
  // ---------------------------------------------------
  const URL_API = 'https://jsonplaceholder.typicode.com/todos/1';

  try {
    const resposta = await fetch(URL_API);

    // ---------------------------------------------------
    // FASE 3 — VALIDAÇÃO
    // Verifica se o servidor retornou um status 2xx.
    // Qualquer código 4xx / 5xx lança um erro explícito.
    // ---------------------------------------------------
    if (!resposta.ok) {
      throw new Error(
        `Falha no servidor: ${resposta.status} — ${resposta.statusText}`
      );
    }

    // ---------------------------------------------------
    // FASE 4 — PROCESSAMENTO
    // Converte o corpo da resposta para JSON e extrai
    // o campo `id`, multiplicando pelo fator de pressão
    // para simular um valor real em BAR.
    // ---------------------------------------------------
    const dados = await resposta.json();
    const pressaoBAR = (dados.id * FATOR_PRESSAO).toFixed(1);
    const porcentagem = Math.min((pressaoBAR / 100) * 100, 100);

    // ---------------------------------------------------
    // FASE 5 — ATUALIZAÇÃO DA INTERFACE
    // Exibe o valor, atualiza a barra de progresso,
    // o badge de status e o horário da última leitura.
    // ---------------------------------------------------

    // Atualiza o display digital
    displayPressao.innerHTML = `${pressaoBAR} <span class="display-unidade">BAR</span>`;
    displayPressao.classList.remove('carregando', 'offline');
    displayPressao.classList.add('online');

    // Atualiza a barra de progresso com cor dinâmica
    barraFill.style.width = `${porcentagem}%`;
    barraFill.setAttribute('aria-valuenow', pressaoBAR);

    if (parseFloat(pressaoBAR) >= LIMITE_CRITICO) {
      barraFill.className = 'progress-bar barra-critica';
    } else {
      barraFill.className = 'progress-bar barra-normal';
    }

    // Atualiza o badge de status
    badgeStatus.textContent = 'ONLINE';
    badgeStatus.className   = 'badge badge-online';

    // Registra horário da última leitura
    ultimaLeitura.textContent = new Date().toLocaleTimeString('pt-BR');

  // ---------------------------------------------------
  // FASE 6 — TRATAMENTO DE ERRO (CATCH)
  // Captura tanto erros de rede (sem conexão, DNS falhou)
  // quanto erros lançados pela Fase 3 (4xx / 5xx).
  // Exibe mensagem amigável e coloca o display em OFFLINE.
  // ---------------------------------------------------
  } catch (erro) {
    console.error('[PRENSA-H5] Erro ao buscar dados:', erro);

    // Mensagem de erro amigável no alerta
    mensagemErro.textContent = erro.message;
    alertaErro.classList.remove('d-none');

    // Display vai para OFFLINE
    displayPressao.innerHTML = `OFFLINE`;
    displayPressao.classList.remove('carregando', 'online');
    displayPressao.classList.add('offline');

    // Barra de progresso zerada
    barraFill.style.width = '0%';
    barraFill.className   = 'progress-bar barra-normal';

    // Badge de status
    badgeStatus.textContent = 'ERRO';
    badgeStatus.className   = 'badge badge-offline';

  // ---------------------------------------------------
  // FASE 7 — FINALIZAÇÃO (FINALLY)
  // Executado SEMPRE, com sucesso ou erro.
  // Remove o spinner e reativa o botão.
  // ---------------------------------------------------
  } finally {
    spinner.classList.add('d-none');
    btnSincronizar.disabled = false;
  }
}
