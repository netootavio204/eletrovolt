# PRD V1 — Sistema WebApp de Orçamentos e Ordem de Serviço para Pintura Residencial

## 1. Nome provisório do sistema

**PintaOS — Sistema de Orçamentos e Ordens de Serviço para Pintura**

## 2. Objetivo principal

Criar um sistema webapp funcional para uma empresa/prestador de serviços de pintura residencial e pequenos serviços relacionados, permitindo:

* Cadastro de clientes.
* Cadastro de categorias de serviço.
* Controle de valores por metragem, unidade ou valor manual.
* Criação de orçamentos profissionais.
* Conversão de orçamento em ordem de serviço.
* Geração de PDF para download, impressão e compartilhamento.
* Controle básico do andamento dos serviços.
* Armazenamento dos dados em banco Supabase.
* Login seguro para acesso ao sistema.

A primeira versão deve ser simples, funcional, organizada e expansível.

## 3. Escopo desta versão

Esta versão deve conter apenas o sistema base de orçamento e ordem de serviço.

### Incluído na V1

* Login e autenticação.
* Dashboard inicial.
* Cadastro de clientes.
* Cadastro de categorias de serviços.
* Cadastro de tipos de cobrança.
* Cadastro de tabela de preços.
* Criação de orçamento.
* Cálculo automático de valores.
* Itens múltiplos no orçamento.
* Desconto, acréscimo e observações.
* Status do orçamento.
* Conversão de orçamento aprovado em ordem de serviço.
* Controle de status da ordem de serviço.
* Geração de PDF do orçamento.
* Geração de PDF da ordem de serviço.
* Botão para baixar PDF.
* Botão para compartilhar PDF pelo WhatsApp.
* Campo para envio por e-mail, podendo inicialmente abrir o cliente de e-mail com o PDF ou link preparado.
* Upload da logo da empresa ou uso de logo padrão.
* Dados da empresa editáveis.
* Layout responsivo para desktop, tablet e celular.

### Fora do escopo da V1

* Geração de imagem com API da OpenAI.
* Comando por voz.
* Simulação visual de pintura em foto.
* Integração direta avançada com WhatsApp Business API.
* Envio automático real de e-mails com servidor SMTP.
* Gestão financeira completa.
* Emissão de nota fiscal.
* Controle de estoque de materiais.
* Aplicativo mobile nativo.
* Multiempresas avançado.
* Assinatura digital avançada.

Essas funções podem ser planejadas para versões futuras.

## 4. Perfil do usuário

O sistema será usado por pintores profissionais, pequenos prestadores de serviço, empresas de pintura residencial e equipes de manutenção.

O usuário principal precisa conseguir montar um orçamento rapidamente, organizar os dados do cliente, transformar o orçamento aprovado em ordem de serviço e gerar um PDF com aparência profissional.

## 5. Problema que o sistema resolve

Hoje muitos orçamentos são feitos manualmente, por WhatsApp ou em papel, causando problemas como:

* Falta de padrão nos valores.
* Esquecimento de itens.
* Dificuldade para localizar orçamentos antigos.
* Dificuldade para transformar orçamento em ordem de serviço.
* Falta de PDF profissional.
* Falta de histórico por cliente.
* Falta de controle de status.
* Dificuldade para compartilhar documentos com o cliente.

O sistema deve resolver esses pontos com uma estrutura simples e confiável.

## 6. Estrutura geral do sistema

O sistema deve ter as seguintes páginas principais:

1. Login
2. Dashboard
3. Clientes
4. Categorias de serviço
5. Tabela de preços
6. Orçamentos
7. Nova cotação/orçamento
8. Detalhe do orçamento
9. Ordens de serviço
10. Detalhe da ordem de serviço
11. Configurações da empresa
12. Perfil do usuário

## 7. Autenticação e acesso

O sistema deve usar autenticação do Supabase Auth.

### Requisitos

* Login por e-mail e senha.
* Cadastro inicial de usuário.
* Recuperação de senha, se possível.
* Cada usuário só deve visualizar os próprios dados.
* Todas as tabelas devem ter `user_id`.
* Usar políticas RLS no Supabase para proteger os dados.

## 8. Dashboard

A página inicial deve mostrar um resumo simples:

* Total de orçamentos criados.
* Orçamentos em aberto.
* Orçamentos aprovados.
* Orçamentos recusados.
* Ordens de serviço em andamento.
* Ordens de serviço finalizadas.
* Valor total em orçamentos aprovados.
* Últimos orçamentos criados.
* Últimas ordens de serviço.

O dashboard não precisa ter gráficos complexos na V1, mas deve ser visual, limpo e objetivo.

## 9. Clientes

O sistema deve permitir cadastrar clientes.

### Campos do cliente

* Nome completo ou nome da empresa.
* CPF/CNPJ, opcional.
* Telefone/WhatsApp.
* E-mail.
* Endereço.
* Cidade.
* Estado.
* CEP.
* Observações.
* Data de cadastro.
* Data de atualização.

### Funções

* Criar cliente.
* Editar cliente.
* Excluir cliente.
* Buscar cliente por nome, telefone ou e-mail.
* Ver histórico de orçamentos do cliente.
* Ver histórico de ordens de serviço do cliente.

## 10. Categorias de serviço

O sistema deve permitir cadastrar categorias de serviços.

### Exemplos iniciais de categorias

* Pintura interna
* Pintura externa
* Textura
* Cimento queimado
* Efeito mármore
* Madeiramento
* Verniz
* Portão
* Fachada
* Muro
* Teto
* Porta
* Outros

### Campos da categoria

* Nome da categoria.
* Descrição.
* Status: ativa ou inativa.
* Data de criação.
* Data de atualização.

### Regras

* O usuário deve poder criar novas categorias conforme necessidade.
* O usuário deve poder inativar uma categoria sem apagar os históricos antigos.
* Categorias inativas não devem aparecer na criação de novos orçamentos, mas devem continuar aparecendo nos documentos antigos.

## 11. Tipos de cobrança

O sistema deve permitir diferentes tipos de cobrança.

### Tipos necessários

* Por metro quadrado, m².
* Por metro linear.
* Por unidade.
* Por diária.
* Valor fechado/manual.

Esses tipos serão usados na tabela de preços e nos itens do orçamento.

## 12. Tabela de preços

O sistema deve permitir cadastrar preços padrão para serviços.

### Campos da tabela de preços

* Categoria do serviço.
* Nome do serviço.
* Descrição.
* Tipo de cobrança.
* Valor unitário.
* Unidade de medida.
* Material incluso: sim ou não.
* Status: ativo ou inativo.
* Observações.

### Exemplos

Serviço: Pintura de parede interna
Categoria: Pintura interna
Tipo de cobrança: m²
Valor unitário: R$ 18,00
Material incluso: Não

Serviço: Textura projetada
Categoria: Textura
Tipo de cobrança: m²
Valor unitário: R$ 35,00
Material incluso: Sim

Serviço: Verniz em madeiramento
Categoria: Madeiramento
Tipo de cobrança: m²
Valor unitário: R$ 40,00
Material incluso: Não

## 13. Orçamentos

A tela de orçamento é uma das partes principais do sistema.

### Campos principais do orçamento

* Número do orçamento.
* Cliente.
* Data de criação.
* Data de validade do orçamento.
* Endereço da obra.
* Título do orçamento.
* Descrição geral.
* Prazo estimado de execução.
* Condições de pagamento.
* Observações internas.
* Observações para o cliente.
* Status.
* Valor subtotal.
* Desconto.
* Acréscimo.
* Valor total.
* Data de aprovação.
* Data de recusa.

### Status do orçamento

* Rascunho
* Enviado
* Em análise
* Aprovado
* Recusado
* Cancelado
* Convertido em ordem de serviço

## 14. Itens do orçamento

Um orçamento deve permitir múltiplos itens.

### Campos do item

* Categoria.
* Serviço.
* Descrição do item.
* Ambiente/local.
* Tipo de cobrança.
* Quantidade.
* Valor unitário.
* Valor total do item.
* Material incluso: sim ou não.
* Observação do item.

### Exemplos de itens

Item 1
Ambiente: Sala
Serviço: Pintura de parede interna
Quantidade: 45 m²
Valor unitário: R$ 18,00
Total: R$ 810,00

Item 2
Ambiente: Fachada
Serviço: Cimento queimado chumbo
Quantidade: 30 m²
Valor unitário: R$ 45,00
Total: R$ 1.350,00

Item 3
Ambiente: Portão
Serviço: Pintura com esmalte sintético
Quantidade: 1 unidade
Valor unitário: R$ 350,00
Total: R$ 350,00

## 15. Regras de cálculo

O sistema deve calcular automaticamente:

### Cálculo por m²

Quantidade em m² × valor unitário = total do item.

### Cálculo por metro linear

Quantidade em metros lineares × valor unitário = total do item.

### Cálculo por unidade

Quantidade de unidades × valor unitário = total do item.

### Cálculo por diária

Quantidade de diárias × valor unitário = total do item.

### Valor manual

O usuário informa diretamente o valor total do item.

### Total do orçamento

Subtotal dos itens - desconto + acréscimo = valor total.

### Desconto

O desconto pode ser informado em:

* Valor fixo em reais.
* Percentual.

### Acréscimo

O acréscimo pode ser informado em:

* Valor fixo em reais.
* Percentual.

## 16. Ordem de serviço

Quando um orçamento for aprovado, o sistema deve permitir converter em ordem de serviço.

### Campos da ordem de serviço

* Número da OS.
* Cliente.
* Orçamento de origem.
* Endereço da obra.
* Data de início prevista.
* Data de término prevista.
* Data de início real.
* Data de finalização real.
* Responsável pelo serviço.
* Equipe, opcional.
* Descrição dos serviços.
* Itens da OS.
* Valor total.
* Status.
* Observações internas.
* Observações para o cliente.

### Status da ordem de serviço

* Aberta
* Agendada
* Em execução
* Pausada
* Finalizada
* Cancelada

### Regras

* Toda OS pode nascer a partir de um orçamento aprovado.
* O sistema também pode permitir criar OS manualmente, mas isso pode ficar como opcional da V1.
* Ao converter orçamento em OS, os itens e valores devem ser copiados para a OS.
* Alterações na OS não devem apagar o histórico original do orçamento.

## 17. PDF do orçamento

O sistema deve gerar PDF profissional do orçamento.

### Conteúdo do PDF

* Logo da empresa.
* Nome da empresa.
* Telefone/WhatsApp.
* E-mail.
* Endereço da empresa, se houver.
* Número do orçamento.
* Data de emissão.
* Validade do orçamento.
* Dados do cliente.
* Endereço da obra.
* Título do orçamento.
* Descrição geral.
* Tabela de itens.
* Subtotal.
* Desconto.
* Acréscimo.
* Total final.
* Condições de pagamento.
* Prazo estimado.
* Observações.
* Campo de aceite do cliente.
* Assinatura do responsável.

### Ações

* Gerar PDF.
* Baixar PDF.
* Abrir PDF em nova aba.
* Compartilhar via WhatsApp com mensagem pronta.
* Preparar envio por e-mail.

## 18. PDF da ordem de serviço

O sistema deve gerar PDF profissional da ordem de serviço.

### Conteúdo do PDF

* Logo da empresa.
* Nome da empresa.
* Número da OS.
* Data de emissão.
* Dados do cliente.
* Endereço da obra.
* Data prevista de início.
* Data prevista de término.
* Responsável pelo serviço.
* Lista dos serviços a executar.
* Observações técnicas.
* Status da OS.
* Valor total, quando aplicável.
* Campo para assinatura do cliente.
* Campo para assinatura do responsável.
* Campo de confirmação de conclusão do serviço.

### Ações

* Gerar PDF.
* Baixar PDF.
* Abrir PDF em nova aba.
* Compartilhar via WhatsApp.
* Preparar envio por e-mail.

## 19. Compartilhamento por WhatsApp

A V1 deve permitir compartilhamento simples pelo WhatsApp usando link com mensagem pronta.

Exemplo de mensagem:

“Olá, segue o orçamento referente ao serviço de pintura solicitado. Qualquer dúvida estou à disposição.”

Na V1, o sistema pode compartilhar o texto e orientar o usuário a anexar o PDF baixado, ou gerar um link público temporário se a estrutura de armazenamento estiver pronta.

## 20. Envio por e-mail

Na V1, o envio por e-mail pode ser simples.

Opção inicial:

* Abrir o cliente de e-mail do usuário com assunto e corpo preenchidos.
* O usuário anexa manualmente o PDF baixado.

Opção futura:

* Envio automático usando provedor de e-mail, como Resend, SendGrid ou SMTP.

A V1 não deve depender de envio automático para funcionar.

## 21. Configurações da empresa

O usuário deve poder configurar os dados da empresa.

### Campos

* Nome da empresa.
* Nome do responsável.
* Telefone/WhatsApp.
* E-mail.
* Documento, opcional.
* Endereço.
* Cidade.
* Estado.
* Logo.
* Texto padrão de observações.
* Texto padrão de condições de pagamento.
* Texto padrão de validade do orçamento.
* Texto padrão de rodapé do PDF.

Essas informações devem aparecer nos PDFs.

## 22. Banco de dados Supabase

O banco deve ser criado com tabelas claras, relacionamentos e proteção por usuário.

### Tabelas principais

#### profiles

* id
* user_id
* nome
* telefone
* created_at
* updated_at

#### company_settings

* id
* user_id
* company_name
* responsible_name
* phone
* email
* document
* address
* city
* state
* zip_code
* logo_url
* default_payment_terms
* default_quote_validity_days
* default_footer_text
* created_at
* updated_at

#### clients

* id
* user_id
* name
* document
* phone
* email
* address
* city
* state
* zip_code
* notes
* created_at
* updated_at

#### service_categories

* id
* user_id
* name
* description
* is_active
* created_at
* updated_at

#### services

* id
* user_id
* category_id
* name
* description
* charge_type
* unit_label
* unit_price
* material_included
* is_active
* notes
* created_at
* updated_at

#### quotes

* id
* user_id
* client_id
* quote_number
* title
* description
* work_address
* issue_date
* valid_until
* estimated_start_date
* estimated_duration
* payment_terms
* client_notes
* internal_notes
* status
* subtotal
* discount_type
* discount_value
* discount_amount
* surcharge_type
* surcharge_value
* surcharge_amount
* total
* approved_at
* rejected_at
* created_at
* updated_at

#### quote_items

* id
* user_id
* quote_id
* category_id
* service_id
* environment
* description
* charge_type
* quantity
* unit_price
* total
* material_included
* notes
* sort_order
* created_at
* updated_at

#### work_orders

* id
* user_id
* quote_id
* client_id
* work_order_number
* title
* description
* work_address
* planned_start_date
* planned_end_date
* real_start_date
* real_end_date
* responsible_name
* team_notes
* status
* client_notes
* internal_notes
* total
* created_at
* updated_at

#### work_order_items

* id
* user_id
* work_order_id
* quote_item_id
* category_id
* service_id
* environment
* description
* charge_type
* quantity
* unit_price
* total
* material_included
* notes
* sort_order
* created_at
* updated_at

#### documents

* id
* user_id
* related_type
* related_id
* document_type
* file_url
* file_name
* created_at

## 23. Supabase Storage

O sistema pode usar buckets do Supabase Storage para armazenar:

* Logo da empresa.
* PDFs gerados.
* Futuramente fotos da obra.
* Futuramente imagens geradas por IA.

### Buckets sugeridos

* company-assets
* generated-documents
* work-photos

Na V1, o mínimo necessário é permitir logo e, se possível, armazenar PDFs.

## 24. Segurança e RLS

Todas as tabelas devem ter `user_id`.

As políticas RLS devem garantir:

* O usuário só pode ver dados criados por ele.
* O usuário só pode editar dados criados por ele.
* O usuário só pode deletar dados criados por ele.
* Dados públicos não devem ser expostos sem necessidade.

## 25. Layout e experiência visual

O sistema deve ter aparência moderna, limpa e profissional.

### Estilo visual sugerido

* Fundo claro.
* Destaques em tons de azul, grafite, branco e laranja discreto.
* Botões grandes e fáceis.
* Tabelas organizadas.
* Cards no dashboard.
* Formulários bem separados por etapas.
* Layout responsivo.

### Prioridade de usabilidade

O sistema deve ser rápido para uso em campo, inclusive pelo celular.

Na criação de orçamento, o usuário deve conseguir:

1. Escolher o cliente.
2. Informar endereço da obra.
3. Adicionar serviços.
4. Ajustar quantidades e valores.
5. Gerar o PDF.
6. Compartilhar com o cliente.

## 26. Fluxo principal do orçamento

1. Usuário faz login.
2. Acessa “Novo orçamento”.
3. Seleciona ou cadastra cliente.
4. Informa dados da obra.
5. Adiciona itens de serviço.
6. O sistema calcula os valores.
7. Usuário adiciona desconto, acréscimo e observações.
8. Salva como rascunho ou marca como enviado.
9. Gera PDF.
10. Envia ou compartilha com o cliente.
11. Se aprovado, marca como aprovado.
12. Converte para ordem de serviço.

## 27. Fluxo principal da ordem de serviço

1. Usuário acessa orçamento aprovado.
2. Clica em “Converter em OS”.
3. Sistema cria uma ordem de serviço com os mesmos dados.
4. Usuário define datas previstas, responsável e observações técnicas.
5. Gera PDF da OS.
6. Durante a execução, altera status.
7. Ao concluir, marca como finalizada.

## 28. Numeração automática

O sistema deve gerar numeração automática.

### Exemplos

Orçamento:

* ORC-000001
* ORC-000002
* ORC-000003

Ordem de serviço:

* OS-000001
* OS-000002
* OS-000003

A numeração deve ser por usuário.

## 29. Campos obrigatórios

### Cliente

* Nome
* Telefone ou e-mail

### Orçamento

* Cliente
* Título
* Pelo menos um item
* Valor total

### Item do orçamento

* Categoria
* Descrição ou serviço
* Tipo de cobrança
* Quantidade
* Valor unitário ou valor manual

### Ordem de serviço

* Cliente
* Descrição
* Pelo menos um item
* Status

## 30. Validações importantes

* Não permitir orçamento sem cliente.
* Não permitir orçamento sem itens.
* Não permitir quantidade negativa.
* Não permitir valor negativo.
* Permitir desconto somente até o limite do subtotal.
* Calcular total sempre que item, desconto ou acréscimo mudar.
* Manter histórico do orçamento mesmo após virar OS.
* Não apagar categoria ou serviço usado em orçamento antigo; preferir inativar.

## 31. Relatórios simples

Na V1, o sistema pode ter relatórios básicos:

* Orçamentos por período.
* Orçamentos aprovados.
* Orçamentos recusados.
* Ordens de serviço em andamento.
* Ordens de serviço finalizadas.
* Valor total aprovado no mês.

Relatórios avançados podem ficar para V2.

## 32. Tecnologias sugeridas

### Frontend

* Next.js ou React.
* Tailwind CSS.
* Componentes reutilizáveis.
* Layout responsivo.

### Backend/Banco

* Supabase.
* Supabase Auth.
* Supabase Database.
* Supabase Storage.
* Supabase RLS.

### PDF

* Biblioteca de geração de PDF no frontend ou backend.
* O PDF precisa ter layout estável e profissional.
* O PDF não pode quebrar tabelas de forma desorganizada.

### Deploy

* Vercel para frontend.
* Supabase para banco e autenticação.

## 33. Requisitos não funcionais

* O sistema deve ser rápido.
* O sistema deve funcionar bem no celular.
* O sistema deve salvar dados de forma segura.
* O sistema deve evitar perda de dados.
* O sistema deve ter formulários claros.
* O sistema deve ter mensagens de erro compreensíveis.
* O sistema deve ter confirmação antes de excluir registros.
* O PDF deve ser legível e profissional.
* O sistema deve permitir expansão futura.

## 34. Prioridades do MVP

### Prioridade máxima

* Login.
* Banco Supabase.
* Clientes.
* Categorias.
* Serviços/tabela de preços.
* Orçamento com itens.
* Cálculo automático.
* PDF do orçamento.
* Conversão em OS.
* PDF da OS.

### Prioridade média

* Dashboard.
* Configurações da empresa.
* Compartilhamento WhatsApp.
* Histórico por cliente.
* Relatórios simples.

### Prioridade baixa para V1

* Upload de fotos da obra.
* Armazenamento automático dos PDFs.
* Envio automático por e-mail.
* Criação manual de OS sem orçamento.
* Gráficos avançados.

## 35. Critérios de aceite

O sistema será considerado funcional quando:

1. O usuário conseguir criar uma conta e fazer login.
2. O usuário conseguir cadastrar clientes.
3. O usuário conseguir cadastrar categorias de serviço.
4. O usuário conseguir cadastrar serviços com valor por m², unidade, metro linear, diária ou manual.
5. O usuário conseguir criar um orçamento com vários itens.
6. O sistema calcular corretamente subtotal, desconto, acréscimo e total.
7. O usuário conseguir gerar PDF do orçamento.
8. O usuário conseguir baixar o PDF.
9. O usuário conseguir compartilhar o orçamento pelo WhatsApp com mensagem pronta.
10. O usuário conseguir marcar orçamento como aprovado.
11. O usuário conseguir converter orçamento aprovado em ordem de serviço.
12. O usuário conseguir gerar PDF da ordem de serviço.
13. O usuário conseguir alterar status da ordem de serviço.
14. Os dados ficarem salvos no Supabase.
15. Um usuário não conseguir acessar dados de outro usuário.

## 36. Cuidados para evitar erros no desenvolvimento

O Codex não deve tentar criar todas as funções futuras ao mesmo tempo.

A primeira versão deve ser construída por etapas:

### Etapa 1

Criar estrutura do projeto, layout base, rotas principais e autenticação.

### Etapa 2

Criar banco Supabase, tabelas, tipos, relacionamentos e RLS.

### Etapa 3

Criar CRUD de clientes, categorias e serviços.

### Etapa 4

Criar tela de orçamento e cálculo automático.

### Etapa 5

Criar detalhe do orçamento e geração de PDF.

### Etapa 6

Criar conversão de orçamento em OS.

### Etapa 7

Criar PDF da OS.

### Etapa 8

Criar dashboard, ajustes finais e testes.

## 37. Futuras versões

### V2

* Upload de fotos da obra.
* Galeria por cliente e por OS.
* Envio real de e-mail automático.
* Assinatura digital simples.
* Relatórios financeiros.
* Controle de recebimentos.
* Controle de materiais.

### V3

* Geração de imagem com IA a partir de foto da obra.
* Comando por texto e voz.
* Simulação de pintura, textura, cimento queimado e efeito mármore.
* Exportação da imagem simulada para orçamento.
* Histórico de imagens geradas.
* Controle de custo da API.

## 38. Resumo final

A V1 do PintaOS deve ser um sistema simples, confiável e profissional para controlar orçamentos e ordens de serviço de pintura residencial.

O foco inicial não é ter muitas funções, mas sim ter uma base sólida:

* Cliente cadastrado.
* Serviço cadastrado.
* Valor por metragem configurado.
* Orçamento calculado.
* PDF profissional gerado.
* Ordem de serviço criada.
* Tudo salvo no Supabase com segurança.

A geração de imagem com IA deve ser deixada para uma etapa futura, quando a base principal do sistema já estiver pronta e validada.
