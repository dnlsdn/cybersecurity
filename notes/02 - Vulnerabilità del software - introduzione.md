> Slides: 031_vulnerabiliySoftware_intro.pdf (slide 1-27)

# 02 - Vulnerabilità del software: introduzione

Il primo blocco sul software. La domanda di partenza è semplice: il software che usiamo può essere un pericolo, e perché? La risposta si costruisce in quattro passi:

1. il software può essere pericoloso per **da dove viene** e per **come è scritto**;
2. un programma perfettamente **corretto** può comunque essere **vulnerabile**, se non verifica l'input che non rispetta le precondizioni;
3. la vulnerabilità diventa una **minaccia** quando l'input arriva da una **sorgente non fidata**, e "non fidata" ha una definizione precisa, basata sui **diritti**;
4. dopo la scoperta di una vulnerabilità c'è un intero ecosistema: **CERT**, ciclo di vita del rischio, **zero-day** e mercato del cybercrime, **database** e **security advisory**.

> [!IMPORTANT]
> **Le due formule del blocco**
>
> **Vulnerabile** = esiste un input malformato senza verifica ed error handling adeguati.
> **Minaccia** = vulnerabilità + input da sorgente non fidata.

Collegamenti: [Cybersecurity - Indice](../README.md) · nota prima: [01 - Introduzione alla sicurezza e terminologia](01%20-%20Introduzione%20alla%20sicurezza%20e%20terminologia.md) · prossimi blocchi: `032` (code injection), `033` (injection nel web), `035` (buffer overflow)

---

## 1. Da dove viene il software (slide 2-4)

Siamo abituati a procurarci il software **scaricandolo da Internet**: sistemi operativi, suite da ufficio, qualsiasi applicazione. La domanda del professore: **ci fidiamo di chi ce lo fornisce?**

### 1.1 Software da fonte non fidata

Eseguire direttamente un programma che arriva da una fonte non fidata è una **minaccia grave**. Esempi:

1. software scaricato da **siti web malevoli**;
2. **trojan** diffusi su social o via email.

**Dove sta la vulnerabilità?** Non nei sistemi informatici. Il sistema operativo fa esattamente quello che deve: esegue un programma che l'utente ha deciso di lanciare. La vulnerabilità sta **nell'utente inesperto** che lo lancia.

> [!WARNING]
> **La fonte non fidata non è la vulnerabilità**
>
> Il sito malevolo è da dove arriva l'attacco. La vulnerabilità è una **debolezza** (nota 01), e qui la debolezza è l'utente che esegue qualsiasi cosa.

Le contromisure attaccano l'utente inesperto da due lati:

1. **formazione**: renderlo meno inesperto (non aprire allegati strani, verificare la provenienza di un programma, per esempio controllando firma e hash come si fa con una ISO di Ubuntu);
2. **soluzioni tecniche che impediscono l'esecuzione**: se non ci si può fidare del giudizio dell'utente, gli si toglie la possibilità di sbagliare. Esempio: Gatekeeper su macOS, che non apre con un doppio clic un'app non firmata.

### 1.2 ... ma non basta

Anche con una fonte **certa e onesta**, il software può essere pericoloso. Un produttore onesto non mette trojan, ma scrive comunque codice con errori. Il software può:

1. contenere **errori logici** rispetto ai requisiti;
2. **non gestire casi limite o input inattesi**;
3. fare **troppe assunzioni sull'ambiente** in cui viene eseguito.

Gancio: **logica, limiti, ambiente.**

Esempio su uno script Python che legge un file di configurazione scritto da noi:

| Motivo | Esempio |
|---|---|
| errore logico | legge `debug = "false"` come stringa e la usa come booleano: una stringa non vuota è vera, il debug resta acceso |
| caso limite | file vuoto, oppure `timeout = -1`, che nessuno aveva previsto |
| assunzione sull'ambiente | dà per scontato che il file lo possa scrivere solo chi l'ha creato, e invece la cartella è scrivibile da altri utenti |

Il secondo punto, gli input inattesi, è il filo di tutto il resto del blocco e delle lezioni successive: SQL injection, XSS e buffer overflow sono tutti input inattesi.

---

## 2. Correttezza del software (slide 5-7)

### 2.1 Precondizioni e postcondizioni

Un programma si può vedere come una scatola: **input → elaborazione → output**.

1. **precondizione**: cosa deve essere vero sull'input perché il programma sia tenuto a funzionare;
2. **postcondizione**: cosa il programma garantisce sull'output, a patto che la precondizione valga.

Esempio con la radice quadrata:

| | `radice(x)` |
|---|---|
| precondizione | $x \geq 0$ |
| postcondizione | il risultato $r$ rispetta $r \geq 0$ e $r \cdot r = x$ |

### 2.2 Definizione di programma corretto

> [!IMPORTANT]
> **Programma corretto**
>
> Un programma è **corretto** quando, **per qualsiasi input che soddisfa le precondizioni**, l'output soddisfa le postcondizioni.
> $$\forall x:\ \text{pre}(x) \Rightarrow \text{post}\big(x, P(x)\big)$$

La definizione è **condizionale**: *se* l'input è in regola, *allora* l'output è in regola. Il programma non garantisce le precondizioni, le **subisce**. Su un input che non le rispetta, la definizione **non dice niente**.

Il professore aggiunge che stiamo **assumendo**, cioè "riponendo fiducia" (nel senso della nota 01), che il produttore o progettista abbia precondizioni e postcondizioni **chiare**, cioè dei **requisiti** ben definiti.

### 2.3 Correttezza e sicurezza

1. **I programmi non corretti sono una minaccia**, perché fanno cose inattese.
2. Contromisure:
   1. **formazione dei programmatori** puntata sulla correttezza rispetto a **requisiti descritti formalmente**;
   2. **collaudo** (testing).

Fin qui è ingegneria del software classica.

### 2.4 La correttezza non basta

**Non è detto che l'input soddisfi le precondizioni.** Chiamiamo `radice(-4)` su una `radice` scritta in modo perfettamente corretto:

1. il programma **resta corretto**: $-4$ non rispetta la precondizione, quindi la definizione non chiede niente per quel caso;
2. la correttezza **non garantisce nulla** su cosa succederà: crash, risultato senza senso, o di peggio;
3. in sicurezza qualcuno **sceglie apposta** l'input peggiore.

> [!WARNING]
> **Correttezza e sicurezza sono proprietà diverse**
>
> Un programma può andare in crash su $-4$ ed essere formalmente corretto. Tutta la sicurezza del software sta nel buco che la definizione di correttezza lascia aperto.

---

## 3. La vulnerabilità: mancata verifica dell'input (slide 8)

Lo schema della correttezza con due aggiunte:

1. sotto le precondizioni c'è la **verifica**: il programma controlla che l'input le rispetti;
2. sotto le postcondizioni c'è l'**error handling**: cosa fa il programma quando la verifica boccia l'input (messaggio d'errore, rifiuto pulito, eccezione gestita) invece di proseguire alla cieca.

![02-01 verifica ed error handling](img/02-01%20verifica%20ed%20error%20handling.svg)

> [!IMPORTANT]
> **Definizione di programma vulnerabile**
>
> Un programma **corretto** è **vulnerabile** quando **esiste un input che non soddisfa le precondizioni** (input **malformato**) per cui **non c'è una verifica e un error handling "adeguati"**.

Nota della slide: tipicamente la verifica

1. **non c'è** proprio, oppure
2. c'è ma **non rileva tutti gli input malformati** (la guardia "bucata").

Esempio del secondo caso. Campo "età" con precondizione $0 \leq \text{età} \leq 120$. Lo sviluppatore scarta tutto ciò che è maggiore di 120 e mostra "età non valida". Il programma è vulnerabile: l'input $-5$ non rispetta la precondizione e passa la guardia. È il caso più insidioso, perché chi rilegge il codice vede un controllo e si sente tranquillo.

> [!WARNING]
> **Non confondere "vulnerabile" con "non corretto"**
>
> Se su un input **in regola** l'output non rispetta le postcondizioni, il programma è **non corretto**. La vulnerabilità riguarda un programma **corretto** e un input **fuori regola**.

---

## 4. Due approcci opposti: by contract e defensive (slide 9)

Si scende dal programma alla singola **chiamata** di metodo o funzione. Fra **chiamante** e **chiamato** c'è un **contratto**:

$$\text{contratto} = \text{precondizione} + \text{postcondizione}$$

Il chiamante si impegna a passare input che rispettano la precondizione, il chiamato a restituire output che rispetta la postcondizione. Resta da decidere **chi controlla** che la precondizione valga davvero.

| | Design by contract | Defensive programming |
|---|---|---|
| il chiamato | **assume** che le precondizioni siano rispettate | **non si fida** e verifica la precondizione |
| costo | **efficiente** | **inefficiente**: ogni chiamata paga la verifica |
| quando si usa | tipicamente nei **rilasci ufficiali** | tipicamente in **sviluppo e debug** |
| sicurezza | | **fondamentale per la sicurezza** |

In sviluppo il defensive serve a **scovare i bug del chiamante** nel punto in cui nascono, invece che tre funzioni più avanti con un crash misterioso. Esempio pratico: gli `assert` di Python spariscono se si lancia `python -O`, cioè sono "defensive in debug, by contract in release".

In release il defensive si usa **solo dove è strettamente necessario**, cioè sugli **input non fidati** (sezione 5).

> [!WARNING]
> **Efficiente non vuol dire sicuro**
>
> Il più efficiente è il by contract, perché non controlla niente. Il defensive è più sicuro proprio perché paga il costo dei controlli.

---

## 5. Input fidato e non fidato (slide 10-12)

### 5.1 Definizione

1. Si considera un **processo P**, cioè l'esecuzione di un programma.
2. P ha in generale **vari input**: standard input, socket, variabili d'ambiente, file, eccetera.
3. Ogni dato in input ha una **sorgente S** (o fonte): il **soggetto che ha creato il dato**.

> [!IMPORTANT]
> **Sorgente non fidata**
>
> $S$ è **non fidata** se $P$ ha **qualche diritto che $S$ non ha**, su almeno un oggetto.
> $S$ è **fidata** se $P$ ha diritti **tutti uguali o minori** di quelli di $S$.

Il senso: se P può fare qualcosa che S non può fare, S, controllando l'input, può indurre P a farlo al posto suo. Se invece P non può fare niente più di S, al massimo S danneggia sé stesso con diritti che aveva già.

Fidato o non fidato **non riguarda l'essere onesti**: è un confronto di diritti. Un recruiter onesto che manda un documento Word è una sorgente non fidata per Word, e l'utente stesso è una sorgente non fidata per `passwd`.

![02-02 sorgente fidata e non fidata](img/02-02%20sorgente%20fidata%20e%20non%20fidata.svg)

### 5.2 La procedura in tre passi

> [!TIP]
> **Come trovare P, S e il diritto**
>
> 1. **P** = il programma **in esecuzione** che riceve. Mai un file, una richiesta, un'email: quelli sono il dato.
> 2. **S** = chi ha **scritto i byte** che arrivano. Mai chi lancia P.
> 3. **Diritto** = un'azione su un oggetto (file, cartella, database) che P può fare e S no.

### 5.3 Esempi (slide 12, più quelli fatti studiando)

| P | Dato | S | Fidata? | Diritto che P ha e S no |
|---|---|---|---|---|
| browser | pagina web | autore della pagina | no | scrivere nella home dell'utente |
| web server | richiesta HTTP | chi ha fatto la richiesta (browser) | no | leggere il filesystem dell'host su cui è installato |
| mail user agent (MUA) | email | autore dell'email | no | scrivere nella home dell'utente |
| `passwd` | parametri del comando | l'utente che lo lancia | no | modificare il file delle password (l'utente può farlo solo **indirettamente**, tramite `passwd`) |
| Acrobat | PDF | autore del PDF | no | scrivere nella home dell'utente |
| Word | documento | chi l'ha mandato | no | scrivere nella home dell'utente |
| `sshd` | tentativo di login | chi si collega | no | leggere `/etc/shadow` e le chiavi dell'host (gira come root) |
| script dell'utente | file di configurazione scritto dall'utente | l'utente | sì | nessuno: P ha gli stessi diritti di S |
| `ls` lanciato dall'utente | argomento scelto dall'utente | l'utente | sì | nessuno |

Il caso di `passwd` merita due righe. Le password stanno in file di sistema che solo root può modificare, eppure ogni utente può cambiare la propria. Il motivo è che `passwd` gira **con i diritti di root anche quando lo lancia un utente qualsiasi** (meccanismo *setuid*, che si vedrà nella parte su Linux). Se `passwd` avesse una vulnerabilità nella gestione dei parametri, l'utente potrebbe far fare al processo, che è root, qualsiasi cosa: scrivere nel file delle password, darsi l'identità di root. È la **privilege escalation** della nota 01, e per questo i programmi setuid sono tra i bersagli preferiti.

---

## 6. Dalla vulnerabilità alla minaccia (slide 11)

> [!IMPORTANT]
> **Minaccia**
>
> Un programma vulnerabile diventa una **minaccia** quando il suo input proviene da una **sorgente non fidata**.
> $$\text{minaccia} = \text{vulnerabilità} + \text{input non fidato}$$

In quel caso la sorgente può sfruttare la vulnerabilità per far compiere al programma **operazioni che altrimenti non potrebbe fare**.

Controprova. Un server di posta ha una vulnerabilità, ma legge solo email scritte dagli amministratori, che hanno più diritti del server. Un amministratore può attivare il bug (per esempio far crashare il server), ma **non è una minaccia**: S è fidata, e qualsiasi cosa ottenga sfruttando il bug poteva già farla da solo.

Non conta **chi scopre** la vulnerabilità: conta da dove arriva l'input.

---

## 7. Effetti di un attacco e programmi a rischio (slide 13-15)

### 7.1 Possibili effetti

Se l'input non è validato, il comportamento può essere **imprevedibile**:

1. **tipicamente crash**, ed è ciò che succede se l'input contiene un errore innocuo, cioè casuale;
2. **nel caso peggiore il programma esegue operazioni arbitrarie**, per esempio formattare il disco;
3. se l'input è **costruito ad arte** da un attaccante, è lui a **decidere cosa eseguirà** il programma attaccato.

Già il semplice crash viola la **disponibilità** (triade della nota 01). Diventa grave quando:

1. il programma **serve molti utenti** (un web server che cade lascia senza servizio tutti);
2. l'attaccante **può ripeterlo a piacere**, rimandando l'input malformato ogni volta che il servizio riparte. È un **denial of service** (DoS).

### 7.2 Applicazioni comuni e input non fidato

Una vulnerabilità diventa minaccia anche in programmi di uso quotidiano, quando l'input (documenti o programmi) arriva via **email, web, FTP**:

1. **suite di produttività** (Office);
2. **viewer** (Acrobat per i PDF);
3. **interpreti, anche se "sicuri"**: la Java Virtual Machine nel browser, la virtualizzazione, le sandbox.

Che un PDF "non sia un programma" non conta. La vulnerabilità non è nel PDF, è **nel programma che lo legge**: Acrobat deve interpretare un formato complicatissimo, e un PDF costruito ad arte colpisce un bug del suo parser. Lo stesso vale per documenti Word e immagini JPEG (sezione 11.3).

### 7.3 Interpreti sicuri e sandbox

Alcuni sistemi eseguono il software in modo da **evitare tutti gli effetti collaterali** che l'esecuzione può provocare, compresi quelli di comportamenti malevoli o attacchi. Questa modalità di esecuzione è a volte detta **sandbox**.

Però **non è detto che la sandbox sia esente da bug**: è software anche lei. Chi riesce a uscirne si ritrova con i **diritti del processo che la ospita** (per esempio il browser, cioè l'utente). È lo stesso schema della sezione 5: ottiene diritti che dall'interno del recinto non aveva.

---

## 8. Riconoscere una vulnerabilità (slide 16-17)

### 8.1 Dai suoi effetti visibili

Un **qualsiasi comportamento anomalo (inatteso)** può essere il segno di una vulnerabilità, a fronte di un input ben formato o, più spesso, **malformato**. Casi notevoli:

| Sintomo | Tipico di | Lo si ritrova in |
|---|---|---|
| **crash** | programmi **compilati** | buffer overflow (`035`) |
| **errore dal database** | **web application** | SQL injection (`032`) |
| **errore dall'interprete** | programmi **interpretati** | es. un `Traceback ... TypeError` di Python |

Gancio: **crash = compilato, errore SQL = web app, errore di linguaggio = interpretato.**

Esempio. Nel campo username di un login si scrive solo un apice `'`, e la pagina risponde "You have an error in your SQL syntax". È un errore dal database, e dice molto: l'input è finito **dentro la query SQL così com'era**, senza verifica, e il `'` ha chiuso in anticipo una stringa della query. Chi scrive l'input può quindi modificare la struttura della query: è la SQL injection. Un messaggio d'errore innocuo ha rivelato la vulnerabilità.

### 8.2 "... ma è difficile da sfruttare"

Spesso ci si chiede se una vulnerabilità sia rilevante, vista la difficoltà di sfruttarla. Il professore risponde:

1. se sia difficile o no da sfruttare **non è una questione che compete all'utente**;
2. gli attaccanti riescono a produrre exploit **anche per vulnerabilità apparentemente non usabili**.

Quindi, nel dubbio, un comportamento anomalo va trattato come una vulnerabilità vera e segnalato (sezione 9). Un utente non può "patcharlo": il software è di qualcun altro.

---

## 9. Cosa fare in caso di sospetta vulnerabilità: i CERT (slide 18, 24)

Chi trova una vulnerabilità in un **software noto** avvisa il "suo" **CERT** (*Computer Emergency Response Team*) o **CSIRT** (*Computer Security Incident Response Team*): due nomi per lo stesso tipo di organizzazione.

Il CERT/CSIRT:

1. **verifica** l'esistenza della vulnerabilità;
2. **avverte il produttore**;
3. dopo un certo periodo (**15-30 giorni**) **divulga il security advisory**, tipicamente via web o mailing list.

La patch la prepara il **produttore**, non il CERT.

Perché aspettare, e perché comunque pubblicare:

| Se il CERT... | Succederebbe che... |
|---|---|
| pubblicasse **subito** | tutti avrebbero le istruzioni per attaccare prima che esista una patch, e nessuno potrebbe difendersi |
| **tacesse per sempre** | il produttore non avrebbe pressione per correggere, gli utenti non potrebbero difendersi nemmeno in parte (disattivare una funzione, mettere un filtro), e intanto un attaccante potrebbe trovare la stessa vulnerabilità e usarla in silenzio |

Il compromesso (fuori dalle slide) si chiama *coordinated* o *responsible disclosure*.

Oltre alle segnalazioni, i CERT svolgono funzioni di:

1. **coordinamento**;
2. **divulgazione**;
3. **supporto alla risposta agli incidenti**.

**Dovrebbero collaborare tra loro, ma raramente succede.**

> [!IMPORTANT]
> **Il CERT italiano**
>
> **CSIRT Italia**, www.csirt.gov.it, presso l'**Agenzia per la Cybersicurezza Nazionale** (ACN). Una lista dei CERT più noti è alla voce "Computer emergency response team" di Wikipedia.

---

## 10. Ciclo di vita di una vulnerabilità ed evoluzione del rischio (slide 19)

![02-03 ciclo di vita e rischio](img/02-03%20ciclo%20di%20vita%20e%20rischio.svg)

| Evento | Rischio |
|---|---|
| prima della scoperta | zero, solo se davvero nessuno la conosce |
| 1 vulnerabilità scoperta | **salto** da zero a un livello già alto |
| 2 vulnerabilità resa pubblica | sale |
| 3 il produttore la conosce | **picco** |
| 4 il produttore avvisa i clienti (non sempre) | scende poco |
| 5 strumenti di sicurezza aggiornati: firme degli IDS, nuovi moduli per gli strumenti di vulnerability assessment | scende poco |
| 6 patch pubblicata | scende **poco** |
| 7 esistenza della patch nota a tutti | **crollo** |
| 8 patch installata su tutti i sistemi colpiti | zero |

Gancio: **scoperta = salto, produttore lo sa = picco, patch pubblicata = poco, patch nota = crollo, patch installata = zero.**

Tre letture del grafico:

1. **La patch pubblicata da sola protegge poco.** Serve che chi gestisce i sistemi sappia che esiste e la installi. Nell'ultima parte della curva la responsabilità passa dal produttore agli **amministratori e utenti**: tenere i sistemi aggiornati fa parte della sicurezza.
2. **Il grafico mostra il caso peggiore**: la vulnerabilità diventa pubblica (2) prima che il produttore la conosca (3). Con la procedura del CERT l'ordine si inverte: prima lo sa il produttore, poi, dopo 15-30 giorni, viene resa pubblica, idealmente con la patch già pronta. La fase iniziale resta a rischio più basso e il salto della pubblicazione arriva quando c'è già un rimedio.
3. **Prima dell'evento 1 il rischio è zero solo in apparenza.** La vulnerabilità era già nel codice; se l'ha trovata un attaccante e la tiene per sé, il rischio è alto e nessuno lo vede. È lo zero-day.

---

## 11. Zero-day e mercato del cybercrime (slide 20-23)

### 11.1 Il mercato degli zero-day

1. Le vulnerabilità **non note** si chiamano **zero-day**: il produttore ha avuto "zero giorni" per correggerle.
2. Uno zero-day è un'**informazione preziosa per chi sviluppa malware**.
3. Gli zero-day si vendono su **mercati illeciti nel dark web** (o *dark net*).
4. Il dark web si basa su **reti cifrate non tracciabili**, come **TOR**.

Da non confondere con il *deep web*, che vuol dire solo "non indicizzato dai motori di ricerca".

### 11.2 Cybercrime market

Anche altri "semilavorati" e prodotti hanno un mercato illecito:

1. **exploit**;
2. **virus**;
3. **zombie**: macchine compromesse;
4. **botnet**: insiemi di zombie **comandati in maniera coordinata**, venduti sempre più spesso come **\*-as-a-service**;
5. **credenziali** per il login a vari servizi;
6. **numeri di carte di credito**;
7. **dati personali**.

Il modello **as-a-service** moltiplica gli attaccanti: la competenza tecnica serve a chi scrive il malware, non a chi lo usa. Chi noleggia una botnet o un ransomware deve solo sapere a chi mandarlo.

### 11.3 La catena del valore

Lo schema della slide 22 viene da un articolo del 2020 sull'economia del **Ransomware-as-a-Service (RaaS)** nel darknet.

![02-04 catena del valore ransomware](img/02-04%20catena%20del%20valore%20ransomware.svg)

La catena principale:

1. il **vulnerability researcher** trova la vulnerabilità ed è **pagato dall'author**;
2. l'**author** scrive il ransomware e lo passa in RaaS al **vendor**, che lo paga;
3. il **vendor** lo offre in RaaS al **distributor** e paga un **rogue hosting provider** (hosting compiacente) per l'infrastruttura;
4. il **distributor** lancia il ransomware sulla **victim**;
5. la vittima paga, e il denaro passa per **money mule, drop, mixer o tumbler**, poi per un **exchanger**, e torna agli attori della catena.

Intorno c'è un **marketplace**: il **marketplace admin** riceve denaro dal vendor e dal distributor, paga il **marketplace developer**, l'**advertiser** e l'hosting, e **collabora** con amministratori, moderatori e contributori dei **forum**.

Mixer, tumbler e money mule servono a **spezzare la tracciabilità del denaro**: i pagamenti in criptovaluta lascerebbero una traccia fino ai criminali. Mixer e tumbler mescolano i fondi di molti utenti, i money mule sono persone che fanno transitare i soldi sui propri conti.

Il senso dello schema: il cybercrime è organizzato come una **filiera industriale**, con ruoli specializzati che si pagano a vicenda.

### 11.4 Un listino prezzi (Kaspersky, 2009)

| Prodotto o servizio | Prezzo |
|---|---|
| botnet | da 50 dollari a migliaia per un attacco continuo di 24 ore |
| dati di conti bancari rubati | da 1 a 1.500 dollari, secondo dettaglio e saldo |
| dati personali per aprire conti a nome altrui | 5-8 dollari per un cittadino USA, **due o tre volte tanto** per un cittadino UE |
| un milione di indirizzi email | 20-100 dollari; lo spammer chiede 150-200 dollari in più per fare l'invio |
| spam mirato | da 70 dollari per qualche migliaio di nomi a 1.000 per decine di milioni |
| account di servizi a pagamento e negozi di giochi (es. Steam) | 7-15 dollari ciascuno |
| accesso a *fast flux botnet* (per i phisher) | 1.000-2.000 dollari al mese |
| spam per migliorare il posizionamento sui motori di ricerca | circa 300 dollari al mese |
| installazione di adware e malware | da 30 centesimi a 1,50 dollari per programma installato; infettare un computer va da **3 dollari in Cina a 120 negli USA** |

Una *fast flux botnet* cambia continuamente gli indirizzi IP dietro un nome di dominio, per non farsi bloccare. Un listino più aggiornato è il *Dark Web Price Index 2022* di privacyaffairs.com.

Il messaggio: i prezzi unitari sono **bassissimi**, è un'economia di volume.

---

## 12. Database di vulnerabilità e security advisory (slide 25-26)

### 12.1 Dove si trovano le vulnerabilità note

Database famosi:

1. **NVD**, *National Vulnerability Database*: nvd.nist.gov;
2. **CVE**, *Common Vulnerabilities and Exposures* (la slide scrive "Common Vulnerability Exposure"): cve.mitre.org.

Altre fonti:

1. **SANS**: www.sans.org;
2. **SecurityFocus**, con la mailing list **Bugtraq**: bugtraq.securityfocus.com;
3. **tutti i produttori** hanno servizi per la sicurezza (mailing list, patch, bug tracking), per esempio Microsoft (microsoft.com/security) e Red Hat (redhat.com/security).

| Sigla | Chi | Cosa fa |
|---|---|---|
| **CVE** | MITRE | dà a ogni vulnerabilità un **nome unico**, `CVE-anno-numero`, con una descrizione breve |
| **NVD** | NIST | **database** che arricchisce ogni CVE con gravità, impatto, versioni vulnerabili, riferimenti, dettagli tecnici |
| **CVSS** | standard | *Common Vulnerability Scoring System*: **punteggio di gravità da 0 a 10**, con un vettore che dice **come** si attacca e **cosa** si colpisce |

Perché serve un nome unico: la stessa falla può comparire nel bollettino del produttore con il suo codice interno, in un allarme dell'IDS con il nome della firma, in uno scanner con un terzo nome. L'amministratore deve capire se è **la stessa vulnerabilità** e se la patch installata chiude l'allarme. Con lo stesso `CVE-...` ovunque, la risposta è immediata: il CVE è la **chiave comune** fra fonti che non si coordinano.

### 12.2 Anatomia di un security advisory

Esempio della slide: la scheda NVD trovata cercando "explorer jpeg".

| Campo | Contenuto |
|---|---|
| identificatore | `CVE-2005-2308` |
| date | pubblicato il 19/7/2005, rivisto il 20/10/2005 |
| fonte | US-CERT/NIST |
| overview | il **decoder JPEG** di Internet Explorer permette ad attaccanti remoti di causare un **denial of service** (consumo di CPU o crash) e **forse di eseguire codice arbitrario** tramite **immagini JPEG costruite ad arte**; dimostrato con `mov_fencepost.jpg`, `cmp_fencepost.jpg`, `oom_dos.jpg`, `random.jpg` |
| CVSS severity | **8.0 (High)**, approssimata |
| range | sfruttabile da remoto |
| impact type | dà accesso all'account dell'utente, permette di interrompere il servizio |
| riferimenti | fonte esterna BID (Bugtraq ID) 14286, su securityfocus.com |
| software vulnerabile | Microsoft Internet Explorer 6.0 SP2 |
| CVSS base score vector | `AV:R/AC:L/Au:NR/C:P/I:P/A:C/B:N` |
| tipo di vulnerabilità | **buffer overflow**, errore di progettazione |
| voce CVE | link alla scheda su cve.mitre.org |

Come si legge il vettore CVSS (versione vecchia):

| Campo | Valore | Significato |
|---|---|---|
| AV | R | vettore d'accesso **remoto** |
| AC | L | complessità d'attacco **bassa** |
| Au | NR | autenticazione **non richiesta** |
| C | P | impatto **parziale** sulla confidenzialità |
| I | P | impatto **parziale** sull'integrità |
| A | C | impatto **completo** sulla disponibilità |
| B | N | peso dell'impatto normale |

Le ultime lettere ripetono la **triade C-I-A** della nota 01.

### 12.3 Lo stesso advisory letto con i concetti del blocco

1. **P** = Internet Explorer, che gira con i diritti dell'utente. **S** = chi ha costruito l'immagine JPEG (non chi avvia il browser). S è **non fidata**: P può leggere i file dell'utente e scrivere nella sua home, l'autore dell'immagine no.
2. **Effetti** (sezione 7.1): ci sono tutti e tre. Crash e consumo di CPU (DoS), esecuzione di codice arbitrario, e siccome l'immagine è costruita ad arte è l'attaccante a scegliere quale codice.
3. **Dove sta il difetto** (sezione 3): non nella correttezza. Il decoder probabilmente funziona su un JPEG ben formato. Manca la **verifica** che un JPEG malformato rispetti il formato (per esempio che le dimensioni dichiarate stiano nel buffer: da qui il buffer overflow), e quindi non scatta nemmeno l'**error handling**.

---

## 13. Quanto pesa la mancata validazione dell'input (slide 27)

Il professore ha scaricato i feed JSON dell'NVD e ha contato le vulnerabilità cercando **parole chiave nel campo "description"**. Avvertenze sul metodo, scritte sulla slide:

1. è una **stima** basata sulla presenza di parole;
2. alcune righe contengono **più parole**, quindi le categorie si sovrappongono;
3. le percentuali sono calcolate sul **totale dei record** dell'anno.

**Vulnerabilità da mancato controllo dell'input**

| | 2012 | 2015 | 2017 | 2019 | 2020 | 2021 (parziale) |
|---|---|---|---|---|---|---|
| XSS | 859 (14,72%) | 992 (11,63%) | 1085 (6,57%) | 1418 (8,66%) | 1659 (9,07%) | 861 (7,56%) |
| CSRF | 172 (2,95%) | 285 (3,34%) | 248 (1,50%) | 336 (2,05%) | 353 (1,93%) | 174 (1,53%) |
| php | 724 (12,41%) | 646 (7,58%) | 969 (5,87%) | 1047 (6,40%) | 1334 (7,30%) | 533 (4,68%) |
| buffer | 436 (7,47%) | 525 (6,16%) | 1328 (8,04%) | 1020 (6,23%) | 1037 (5,67%) | 777 (6,82%) |
| sql | 344 (5,90%) | 420 (4,93%) | 671 (4,06%) | 639 (3,90%) | 778 (4,26%) | 454 (3,99%) |
| **totale** | **2535 (43,45%)** | **2868 (33,64%)** | **4301 (26,05%)** | **4460 (27,24%)** | **5161 (28,23%)** | **2799 (24,58%)** |

**Altre vulnerabilità**

| | 2012 | 2015 | 2017 | 2019 | 2020 | 2021 (parziale) |
|---|---|---|---|---|---|---|
| configuration | 129 (2,21%) | 155 (1,82%) | 336 (2,04%) | 590 (3,60%) | 594 (3,25%) | 406 (3,57%) |
| default | 98 (1,68%) | 104 (1,22%) | 269 (1,63%) | 360 (2,20%) | 404 (2,21%) | 265 (2,33%) |
| password | 196 (3,36%) | 252 (2,96%) | 432 (2,62%) | 560 (3,42%) | 695 (3,80%) | 297 (2,61%) |
| firmware | 52 (0,89%) | 167 (1,96%) | 447 (2,71%) | 477 (2,91%) | 410 (2,24%) | 239 (2,10%) |
| android | 168 (2,88%) | 412 (4,83%) | 1200 (7,27%) | 771 (4,71%) | 695 (3,80%) | 365 (3,21%) |

**Totale record:** 5834 (2012), 8526 (2015), 16509 (2017), 16370 (2019), 18282 (2020), 11385 (2021, parziale).

![02-05 mancata validazione nel tempo](img/02-05%20mancata%20validazione%20nel%20tempo.svg)

Due letture:

1. **La percentuale scende, i numeri assoluti raddoppiano.** Le vulnerabilità da input passano da 2535 a 5161, il totale da 5834 a 18282 (il triplo). La quota cala perché **le altre categorie crescono più in fretta**, non perché si sia imparato a validare l'input: in valore assoluto il problema è peggiorato.
2. **La validazione dell'input domina.** Il solo XSS (fra 6,5% e 15%) supera quasi sempre ogni singola categoria "altra", che resta sul 2-4% (android arriva al 7% solo nel 2017). Tutto insieme, il mancato controllo dell'input vale da **un quarto a quasi metà** delle vulnerabilità registrate.

XSS, CSRF, SQL injection e buffer overflow sono esattamente gli argomenti delle lezioni successive (`032`, `033`, `035` e le slide pratiche di web security).

---

## 14. Ripasso a freddo

Rispondi prima di aprire. Le domande sono costruite sugli errori fatti studiando questo blocco.

<details><summary>1. Software scaricato da un sito malevolo: dov'è la vulnerabilità? Quali contromisure?</summary>

Nell'**utente inesperto** che lo esegue, non nella fonte (che è da dove arriva l'attacco) e non nei sistemi. Contromisure: **formazione** e **soluzioni tecniche che impediscono l'esecuzione** (es. Gatekeeper).

</details>

<details><summary>2. Fonte certa e onesta: perché il software può essere pericoloso lo stesso?</summary>

Tre motivi: **errori logici** rispetto ai requisiti, **casi limite e input inattesi** non gestiti, **troppe assunzioni sull'ambiente**. Gancio: logica, limiti, ambiente.

</details>

<details><summary>3. Definizione di programma corretto. Che parola non deve mancare?</summary>

Per **qualsiasi** input che soddisfa le precondizioni, l'output soddisfa le postcondizioni. La parola è "se": la definizione è condizionale e non dice niente sugli input fuori regola.

</details>

<details><summary>4. `radice` corretta con precondizione x ≥ 0, chiamata con -4. È ancora corretta? Cosa garantisce la correttezza?</summary>

Sì, resta corretta: -4 non soddisfa le precondizioni, quindi la definizione non chiede niente. La correttezza non garantisce nulla su cosa succederà.

</details>

<details><summary>5. Definizione di programma vulnerabile. I due casi della verifica?</summary>

Un programma **corretto** è vulnerabile se **esiste un input malformato** (che non rispetta le precondizioni) **senza verifica ed error handling adeguati**. La verifica o **non c'è**, o **non rileva tutti** gli input malformati.

</details>

<details><summary>6. Un programma dà output sbagliato su un input in regola: è vulnerabile?</summary>

No, è **non corretto**. La vulnerabilità riguarda un programma corretto e un input fuori regola.

</details>

<details><summary>7. Guardia "età > 120 → errore", precondizione 0 ≤ età ≤ 120. Vulnerabile? Quale caso?</summary>

Sì: -5 non rispetta la precondizione e passa. È il secondo caso, verifica presente ma bucata.

</details>

<details><summary>8. By contract e defensive: quale è efficiente? Quando si usa ciascuno?</summary>

By contract: il chiamato assume le precondizioni, è **efficiente**, si usa nei rilasci. Defensive: il chiamato verifica, è **inefficiente**, si usa in sviluppo e debug (scova i bug del chiamante) ed è **fondamentale per la sicurezza**: in release solo dove serve, cioè sugli input non fidati.

</details>

<details><summary>9. Definizione di sorgente non fidata.</summary>

S è non fidata se P ha **qualche diritto che S non ha, su almeno un oggetto**. Fidata se i diritti di P sono tutti uguali o minori di quelli di S.

</details>

<details><summary>10. Web server che riceve una richiesta HTTP: P, S, fidata, diritto?</summary>

P = il **web server** (processo), non la richiesta, che è il dato. S = chi ha fatto la richiesta. Non fidata: il web server legge il filesystem dell'host, il browser remoto no. I dati non hanno diritti, solo processi e soggetti.

</details>

<details><summary>11. Internet Explorer che decodifica un JPEG malevolo: chi è S?</summary>

**Chi ha costruito l'immagine**, non chi avvia il browser. S è sempre chi ha scritto i byte.

</details>

<details><summary>12. Word che apre un documento mandato da un recruiter onesto: S è fidata?</summary>

No. Word può scrivere nella home dell'utente, il recruiter no. La definizione confronta diritti, non l'onestà.

</details>

<details><summary>13. Utente che lancia `passwd`: fidato? Cosa otterrebbe sfruttando una vulnerabilità?</summary>

Non fidato: `passwd` gira come root e può modificare il file delle password, l'utente no (solo indirettamente). Sfruttandolo otterrebbe i poteri di root: **privilege escalation**, non solo la lettura delle password.

</details>

<details><summary>14. Quando una vulnerabilità diventa una minaccia?</summary>

Quando l'input del programma vulnerabile arriva da una **sorgente non fidata**. Vulnerabilità + input non fidato = minaccia. Non conta chi la scopre.

</details>

<details><summary>15. Server di posta vulnerabile che legge solo email degli amministratori (più diritti del server). Minaccia?</summary>

No: il bug si può attivare, ma S è fidata, e ciò che ottiene sfruttandolo poteva già farlo da solo.

</details>

<details><summary>16. Tre sintomi visibili di una vulnerabilità, ciascuno con il tipo di programma.</summary>

Crash → programmi compilati. Errore dal database → web application. Errore dall'interprete → programmi interpretati.

</details>

<details><summary>17. `Traceback (most recent call last) ... TypeError` in risposta a una richiesta: che sintomo è?</summary>

Errore dall'interprete (Python): programma interpretato. Non è un errore SQL.

</details>

<details><summary>18. Quale proprietà viola già un crash, e quando è grave?</summary>

Disponibilità. Grave quando il programma serve molti utenti o quando l'attaccante può ripetere il crash a piacere (denial of service).

</details>

<details><summary>19. Perché un PDF, che non è un programma, può essere pericoloso?</summary>

La vulnerabilità è nel programma che lo legge: un PDF costruito ad arte colpisce un bug del parser. S = autore del PDF, non fidata.

</details>

<details><summary>20. Cosa fa il CERT dopo una segnalazione? Chi fa la patch? CERT italiano?</summary>

Verifica la vulnerabilità, avverte il produttore, dopo **15-30 giorni** divulga il security advisory. La patch la fa il produttore. CERT italiano: **CSIRT Italia**, csirt.gov.it, presso l'**Agenzia per la Cybersicurezza Nazionale**.

</details>

<details><summary>21. Curva del rischio: dov'è il picco? Quando crolla?</summary>

Salto alla scoperta, **picco quando il produttore la conosce** (dopo la pubblicazione), scende poco con la patch pubblicata, **crolla quando l'esistenza della patch è nota a tutti**, zero quando è installata ovunque.

</details>

<details><summary>22. Nella slide 19 la vulnerabilità diventa pubblica prima che il produttore la conosca. Con il CERT?</summary>

Ordine inverso: prima il produttore, poi la pubblicazione dopo 15-30 giorni, idealmente con la patch pronta. La fase iniziale resta a rischio più basso.

</details>

<details><summary>23. Zero-day: definizione, dove si vende, su che reti.</summary>

Vulnerabilità non nota, preziosa per chi sviluppa malware. Si vende su mercati illeciti nel **dark web**, basato su reti cifrate non tracciabili come **TOR**.

</details>

<details><summary>24. Differenza tra zombie e botnet? Perché l'as-a-service moltiplica gli attaccanti?</summary>

Zombie = macchina compromessa; botnet = insieme di zombie comandati in modo coordinato. L'as-a-service separa chi ha la competenza (author) da chi attacca (distributor), che deve solo scegliere le vittime.

</details>

<details><summary>25. A cosa servono mixer, tumbler e money mule?</summary>

A spezzare la tracciabilità del denaro pagato dalle vittime.

</details>

<details><summary>26. CVE, NVD, CVSS in una riga ciascuno.</summary>

CVE (MITRE): nome unico `CVE-anno-numero`. NVD (NIST): database che arricchisce ogni CVE con gravità, impatto, versioni, riferimenti. CVSS: punteggio di gravità 0-10 con vettore su come si attacca e cosa si colpisce.

</details>

<details><summary>27. Advisory di IE e JPEG: il difetto è nella correttezza o nella verifica?</summary>

Nella **verifica**: il decoder non controlla che un JPEG malformato rispetti il formato (buffer overflow), e quindi manca anche l'error handling. Sui JPEG ben formati è probabilmente corretto.

</details>

<details><summary>28. La quota delle vulnerabilità da input scende dal 43% al 28%: si valida meglio l'input?</summary>

No: in numeri assoluti raddoppiano (2535 → 5161). La quota scende perché il totale triplica (5834 → 18282) e le altre categorie crescono più in fretta.

</details>
