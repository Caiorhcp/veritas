# Página de unidade: briefing e esqueleto

Preencha o briefing com fatos reais antes de escrever marcação. O que você não souber fica como `TODO(pessoa): ...` e vai para o relatório.

## Briefing (um por unidade)

```
Unidade: <nome> — <bairro>, <cidade>
URL: /unidades/<slug>   (ou o padrão do projeto)
Busca principal: <do mapa de palavras-chave>     Secundárias: <2 a 4>
NAP: <nome> | <logradouro, número, complemento> | <bairro> | <CEP> | <cidade/UF> | <telefone> | <WhatsApp>
Horário: <regular> | Feriados: <observações, inclusive municipais>
Serviços NESTA unidade: <lista; páginas de destino> | Convênios aceitos aqui: <lista>
O que é próprio daqui (pelo menos 4, cada um só vale aqui):
  1. <como chegar / estacionamento / ônibus / ponto de referência>
  2. <equipe ou profissionais desta unidade>
  3. <serviço, equipamento ou horário que só esta unidade tem>
  4. <bairros ou cidades atendidos a partir daqui>
  5. <acessibilidade>
Fotos disponíveis: <fachada, interior, equipe> (reais, com autorização de quem aparece)
Dúvidas da unidade (recepção / WhatsApp / Perfil): <3 a 6 perguntas com resposta do negócio>
Unidades próximas para linkar: <2 ou 3>
Passou no teste da troca? <sim/não — se não, não publique>
```

## Esqueleto (HTML semântico; adapte aos componentes do projeto)

Em JSX use `<br />` e `className`.

```html
<main>
  <nav aria-label="Trilha de navegação"><!-- Início › Unidades › <Bairro> --></nav>

  <h1><Serviço/categoria> <no/na/em> <Bairro>, <Cidade></h1>
  <p><!-- 2 ou 3 frases: o que a unidade oferece e para quem; responde à busca principal --></p>

  <section aria-labelledby="contato">
    <h2 id="contato">Endereço, horário e contato</h2>
    <address>
      <strong><Nome></strong><br><Logradouro, número, complemento> – <Bairro><br><CEP> <Cidade> – <UF>
    </address>
    <p><a href="tel:+55...">(19) ...</a> · <a href="https://wa.me/55...">WhatsApp</a></p>
    <table><!-- horário --></table>
    <a href="<URL do Maps desta unidade>">Como chegar</a>
  </section>

  <section aria-labelledby="servicos">
    <h2 id="servicos">Serviços desta unidade</h2>
    <ul><!-- links para as páginas de serviço --></ul>
  </section>

  <section aria-labelledby="local">
    <h2 id="local">Como chegar e o que esperar</h2>
    <!-- o que é próprio daqui; fotos com alt descritivo -->
  </section>

  <section aria-labelledby="duvidas">
    <h2 id="duvidas">Dúvidas sobre a unidade <Bairro></h2>
    <!-- perguntas e respostas reais -->
  </section>

  <section aria-labelledby="proximas">
    <h2 id="proximas">Outras unidades perto</h2>
    <ul><!-- 2 ou 3 links com texto descritivo --></ul>
  </section>
</main>
```

O NAP do `<address>` e o JSON-LD saem do mesmo objeto de dados.
