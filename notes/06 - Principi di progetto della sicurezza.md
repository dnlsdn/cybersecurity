> Slides: 059_designPrinciples.pdf (slide 1-17)

# 06 - Principi di progetto della sicurezza

La nota precedente ([05 - Pianificazione della sicurezza e analisi dei rischi](05%20-%20Pianificazione%20della%20sicurezza%20e%20analisi%20dei%20rischi.md)) diceva **cosa** proteggere e quanto spendere. Questa dice **come** progettare politiche e meccanismi di sicurezza: nove principi, più l'idea che vanno bilanciati fra loro.

Il filo:

1. minimalità dei diritti e RBAC;
2. mediazione completa;
3. default sicuri e default password;
4. isolamento: cos'è, vantaggi, punti di vista;
5. defence in depth;
6. semplicità di progetto;
7. progetto aperto;
8. usabilità;
9. eterogeneità di vendor;
10. compromesso, sinergia e antagonismo.

**Esempio che torna in tutta la nota**: la stessa **clinica** della nota 05, con receptionist, medici, amministratore di sistema, server delle cartelle cliniche e Wi-Fi per i pazienti in sala d'attesa.

> [!IMPORTANT]
> **Le tre idee da portare all'esame**
>
> 1. I nove principi: **minimalità dei diritti, mediazione completa, default sicuri, isolamento, defence in depth, semplicità, progetto aperto, usabilità, eterogeneità di vendor**.
> 2. Ogni principio ha una definizione secca da sapere dire in una riga: per esempio mediazione completa = **controllo a ogni accesso**, defence in depth = **più contromisure diverse attive insieme**, default sicuri = **di partenza si nega**.
> 3. I principi sono spesso in conflitto: **usabilità e semplicità** contro tutti gli altri. Un buon progetto è un **compromesso** fra principi, budget e altri vincoli.

Collegamenti: [Cybersecurity - Indice](../README.md) · nota prima: [05 - Pianificazione della sicurezza e analisi dei rischi](05%20-%20Pianificazione%20della%20sicurezza%20e%20analisi%20dei%20rischi.md)

---

## 1. Minimalità dei diritti (slide 2)

A un soggetto si concedono **solo i diritti necessari** per i suoi compiti.

1. I diritti non necessari **non si concedono**. Meglio una **whitelist** (elenco di ciò che è permesso) che una **blacklist** (elenco di ciò che è vietato): meno possibilità di **errori e dimenticanze**. Con la whitelist una cosa dimenticata resta vietata; con la blacklist diventa permessa.
2. I diritti si danno solo **per il tempo necessario**.
3. Capire quali sono i diritti minimi **di ogni singolo soggetto** può essere **difficile o costoso**. Best practice: decidere i diritti in base al **ruolo** del soggetto e non al soggetto direttamente. È il **Role Based Access Control (RBAC)**.
4. Anche trovati i diritti minimi ideali, **non è detto che la tecnologia permetta** di realizzare quella configurazione.

![06-01 rbac clinica](img/06-01%20rbac%20clinica.svg)

> [!NOTE]
> **Clinica**
>
> Alla receptionist servono **anagrafica e agenda**, non la lettura di tutto il server: leggere le diagnosi non le serve. Il tecnico esterno che ripara il server ha l'accesso **per quel giorno**. Se il ruolo "Medico" fa vedere al dott. Verdi, ortopedico, anche cardiologia e pediatria, il ruolo è troppo grossolano (approssima male i diritti minimi): si crea il ruolo "Medico ortopedia". Se il software non distingue i reparti, quel ruolo non si può configurare: è il punto 4.

> [!WARNING]
> **Errori da non rifare**
>
> - Minimalità non è solo "lettura sì, scrittura no": riguarda anche **quali dati**.
> - RBAC si usa **perché** trovare i diritti minimi persona per persona è difficile e costoso.

---

## 2. Mediazione completa (slide 3)

Il principio chiede di **effettuare il controllo a ogni accesso**.

1. Nei sistemi reali spesso il controllo si fa **una sola volta, all'inizio della "transazione"**.
2. Quindi un cambiamento di permessi **non ha effetto sulle transazioni già iniziate**, per esempio i **file già aperti**.
3. Esempio del professore: in **UNIX** il controllo di accesso ai file lo fa solo la system call **`open`**, non le operazioni successive (`read`, `write`).

![06-02 mediazione completa unix](img/06-02%20mediazione%20completa%20unix.svg)

> [!NOTE]
> **Clinica**
>
> Alle 9 Verdi apre una cartella, alle 10 l'amministratore gli revoca il permesso, alle 10:30 Verdi ci scrive ancora: il sistema non lo blocca, perché il controllo c'è stato solo alla `open`. Un attaccante che sa che domani perderà l'accesso a un file può aprirlo oggi e tenerlo aperto.

> [!WARNING]
> **Errore da non rifare**
>
> Mediazione completa **non** è "circondare di sicurezze" né "aggiornare periodicamente i permessi": è **controllare a ogni accesso**.

---

## 3. Default sicuri e default password (slide 4-5)

**Default sicuri** (slide 4): le configurazioni di default devono essere sicure, cioè il default è **negare** diritti e accessi. Due varianti:

1. politica **massimamente restrittiva**, che **obbliga alla riconfigurazione**;
2. **minimi accessi per il caso d'uso tipico**.

Perché:

1. un diritto **negato** di default lascia **sicuramente** il sistema in uno stato sicuro. Tende a scontentare l'utente, ma è **l'utente stesso ad avvertire l'amministratore** se gli manca un diritto necessario;
2. un diritto **concesso** di default può rendere il sistema insicuro **in certi contesti**: l'amministratore **può non pensare a negarlo** esplicitamente, e l'utente contento di avere un diritto in più **non lo segnalerà**.

![06-03 default sicuri](img/06-03%20default%20sicuri.svg)

> [!NOTE]
> **Clinica**
>
> Il nuovo software delle cartelle, appena installato, dà a tutti solo il profilo d'uso più comune (consultare l'agenda): è la variante "minimi accessi per il caso d'uso tipico". Il resto lo apre l'amministratore, su richiesta.

**Default password** (slide 5), un caso notevole di default:

1. serve per forza **un primo default**, per entrare la prima volta e configurare;
2. è critico per **apparati di rete e IoT**: si raggiungono **solo via rete**, quindi sono esposti agli attacchi. Caso famoso: la **botnet Mirai** (infettava telecamere e router con le credenziali di fabbrica).

Due scelte, ognuna col suo problema:

| scelta | problema | nota |
|---|---|---|
| **password uguale per tutte le istanze** | **nota a tutti**, anche agli attaccanti (repository online) | servono **contromisure**, per esempio amministrazione possibile solo da **interfacce "fidate"**: fattibile per un firewall, non per altri dispositivi IoT |
| **password diversa per ogni istanza** | **scomoda da inserire** | esempio: le password dei **router forniti dagli operatori**, stampate sull'etichetta |

> [!NOTE]
> **Clinica**
>
> Il firewall ha più interfacce di rete: una si dedica all'amministrazione e si collega solo al PC dell'amministratore. La telecamera ha di solito una sola interfaccia, la stessa del video, e niente tastiera né schermo: si amministra solo dalla rete normale, dove sta anche l'attaccante.

> [!WARNING]
> **Errori da non rifare**
>
> - Default sicuri **non** è "cambiare la password": quello è il caso particolare della default password. Default sicuri = **di partenza si nega**.
> - La default password esiste perché **serve un primo accesso**, non "per costringere l'utente a cambiarla".

---

## 4. Isolamento, o confinamento (slide 6-8)

**Cos'è** (slide 6):

1. molte configurazioni di sicurezza **isolano** certi **soggetti e oggetti** da altri, secondo una suddivisione in **zone di sicurezza**;
2. le zone si fanno spesso **in base alla criticità** (esempio del professore: amministrazione, ingegneria, studenti);
3. l'effetto è **limitare la condivisione delle risorse o la comunicazione** (fra servizi, utenti, processi), quindi limitare gli attacchi da un servizio o utente a un altro.

**Vantaggi** (slide 7):

1. un incidente in una zona **difficilmente si propaga** alle altre (esempio: contagio da malware);
2. **semplifica pianificazione e gestione** della sicurezza: permette di **separare le responsabilità** di gestione e pianificazione;
3. spesso implica **meno risorse condivise**, quindi meno **single point of failure**. Attenzione: oggi la **virtualizzazione** nasconde la condivisione di certe risorse, quindi questo vantaggio **può non essere vero**.

> [!NOTE]
> **Clinica**
>
> Tre zone: personale (PC reception e medici), server (cartelle), pazienti (Wi-Fi). Se le tre zone sono tre macchine virtuali sullo stesso server fisico, restano veri la non propagazione e la gestione separata; salta il vantaggio sul single point of failure, perché se cade l'host cadono tutte e tre.

**Punti di vista** (slide 8):

1. **isolare per proteggere**: un soggetto con **funzionalità critica** si isola per proteggerlo dagli altri;
2. **isolare per contenere**: un soggetto **vulnerabile** si isola per proteggere gli altri da lui;
3. **isolamento asimmetrico**: vale in una direzione sola. Esempio del professore: **amministratore contro utenze normali** (l'amministratore raggiunge gli utenti, gli utenti non raggiungono lui).

![06-04 isolamento punti di vista](img/06-04%20isolamento%20punti%20di%20vista.svg)

> [!NOTE]
> **Clinica**
>
> Il server delle cartelle si isola per **proteggere**, il Wi-Fi dei pazienti per **contenere** (non perché "conta poco", ma perché è pericoloso: entra chiunque). Il vecchio PC con Windows XP che comanda le radiografie vale per **tutti e due**: è vulnerabile (non si aggiorna), quindi si contiene; ha una funzionalità critica e non si può correggere, quindi si protegge.

> [!WARNING]
> **Errori da non rifare**
>
> - Non scambiare i nomi: zona **critica** = proteggere, zona **vulnerabile** = contenere.
> - La virtualizzazione toglie **solo** il vantaggio sui single point of failure, non tutto l'isolamento.
> - L'isolamento **riduce** i single point of failure ("spesso"), non li elimina.

---

## 5. Defence in depth (slide 9-10)

Detta anche **layered security**.

1. Dato un **budget**, **ripartirlo fra più contromisure** spesso protegge meglio che spenderlo tutto in una sola.
2. Le contromisure devono essere **tutte contemporaneamente attive** nella difesa,
3. ma devono avere **modi di operare diversi**: eterogeneità **di fini, non di vendor**.
4. Spesso è **più difficile forzare varie contromisure** che una sola, **anche se costosa**.

Esempi (slide 10), tutti del tipo "per ottenere l'accesso serve il **consenso di più entità di controllo**":

1. **autenticazione a più fattori** (MFA);
2. **più firewall in serie**;
3. in crittografia, **parti di uno stesso segreto distribuite su più host**;
4. **multisignature** nella firma elettronica;
5. combinazioni **antivirus / firewall / IDS**.

![06-05 defence in depth](img/06-05%20defence%20in%20depth.svg)

> [!NOTE]
> **Clinica**
>
> Due firewall in serie dello stesso modello e con le stesse regole, comprati da due fornitori diversi, **non** sono defence in depth fatta bene: operano nello stesso modo, quindi ciò che passa il primo passa anche il secondo. Il fornitore diverso è eterogeneità di vendor, che qui non conta.

> [!WARNING]
> **Errore da non rifare**
>
> Defence in depth **non** è "approfondire la difesa contro una vulnerabilità": è **più contromisure diverse, attive insieme**.

---

## 6. Semplicità di progetto (slide 11)

Meccanismi e politiche di sicurezza devono essere **i più semplici possibile**. Cinque leve:

1. **diminuire il numero di elementi** del sistema;
2. **diminuire le interazioni** fra gli elementi;
3. **semplificare interfacce, protocolli e interazione** fra gli elementi;
4. **diminuire le righe di codice**;
5. rendere **semplici configurazione e gestione**.

Vantaggi:

1. pochi elementi, **pochi punti in cui sbagliare**: **meno bug** e **meno errori di configurazione**;
2. un sistema semplice è **più facile da capire e da aggiustare** quando ci sono problemi.

Citazione in slide: *"Quello che non c'è non si rompe"*, H. Ford.

> [!NOTE]
> **Clinica**
>
> Un software con 200 opzioni e 15 moduli che si parlano è meno sicuro di uno con 10 opzioni e 3 moduli che fa le stesse cose essenziali: il rischio sta nei moduli, nei **collegamenti** fra loro e nelle opzioni da configurare.

---

## 7. Progetto aperto (slide 12-13)

**Il principio** (slide 12):

1. la sicurezza **non deve dipendere dalla segretezza** del progetto, dell'implementazione o delle politiche: **no "security through obscurity"**;
2. la sicurezza sta nella segretezza di **password e chiavi crittografiche**, chiamate appunto **"segreti"**;
3. **non** significa che il codice **deve** essere pubblico. **Può** esserlo, se si prevede e accetta che ci siano bug: **a lungo andare** la sicurezza **aumenta**, grazie al **code review della community**;
4. security through obscurity è ammissibile **solo come rimedio temporaneo**, quando **non si è sicuri della correttezza** del progetto, del codice o della politica: in quei casi è meglio tenerli nascosti, ma **non è una best practice**.

**Nella pratica** (slide 13), il principio si applica spesso ai **prodotti a larga diffusione**:

1. un prodotto molto diffuso **beneficia del controllo** dei suoi clienti e utenti;
2. i clienti **ritengono** un progetto aperto più affidabile, quindi è **più appetibile commercialmente**.

Invece **prodotti e politiche ad hoc** spesso restano segreti:

1. la politica o i meccanismi di un'organizzazione **difficilmente sono privi di bug** o falle;
2. pubblicarli **faciliterebbe gli attacchi**;
3. i vantaggi delle verifiche della comunità sono **minimi**: comunità **inesistente o troppo piccola**.

> [!NOTE]
> **Clinica**
>
> Il produttore che dice "siamo sicuri perché nessuno sa come funziona il nostro algoritmo" fa security through obscurity: deve restare segreta la **chiave**, non l'algoritmo. Il firewall della clinica va diviso in due: il **software del prodotto** è a larga diffusione e può essere aperto; le **regole** scritte dalla clinica sono una politica ad hoc e restano segrete. Lo script fatto in casa per esportare le cartelle, finché non è verificato, si tiene nascosto: è il rimedio temporaneo.

> [!WARNING]
> **Errore da non rifare**
>
> Il firewall commerciale con regole della clinica non si "pubblica" in blocco: aperto il prodotto, segrete le regole.

---

## 8. Usabilità, o accettabilità psicologica (slide 14)

1. Meccanismi e politiche di sicurezza **non devono aggiungere difficoltà** all'accesso alle risorse da parte degli utenti.
2. Altrimenti gli utenti:
   1. si **rifiuteranno** di usare il sistema;
   2. cercheranno di **aggirare** le limitazioni per lavorare agevolmente;
   3. **abbandoneranno**.
3. Un progetto **aperto e semplice** aiuta a **raccogliere feedback**, e questo normalmente migliora l'usabilità.
4. È un **obiettivo difficile**.

> [!NOTE]
> **Clinica**
>
> Password di 20 caratteri da cambiare ogni settimana più il codice sul telefono a ogni cartella: i medici attaccano la password su un post-it sul monitor. Il sistema è diventato **meno** sicuro.

---

## 9. Eterogeneità di vendor (slide 15)

1. Usare **sistemi eterogenei**: servizi su sistemi diversi (esempio: Windows e Linux) hanno **meno probabilità di essere attaccati dallo stesso hacker**, perché **gli exploit sono diversi**.
2. Collegata a **defence in depth** e a **isolamento**.
3. Raggiungere alta eterogeneità è problematico:
   1. **trovare sistemi diversi è difficile** ("quanti sistemi operativi conosci? quanti web server?");
   2. **difficoltà di gestione**: gli amministratori **rifiutano** di gestire sistemi molto eterogenei, cioè torna l'**accettabilità psicologica**.

> [!NOTE]
> **Clinica**
>
> Quattro server con lo stesso sistema operativo: un exploit li prende tutti e quattro. Due e due con sistemi diversi: ne prende due.

> [!WARNING]
> **Errore da non rifare**
>
> Eterogeneità **di fini** (slide 9, defence in depth: contromisure che fermano cose diverse, per esempio firewall più antivirus più MFA) e eterogeneità **di vendor** (slide 15: produttori diversi, per esempio Windows e Linux) sono due cose diverse.

---

## 10. Compromesso, sinergia e antagonismo (slide 16-17)

**Compromesso** (slide 16):

1. i principi sono **spesso in conflitto** fra loro;
2. tipicamente **usabilità e semplicità** sono in conflitto **con tutti gli altri**;
3. un buon progetto trova il **giusto compromesso** fra **i principi**, i **vincoli di budget** e **altri vincoli** (per esempio tecnologici).

**Sinergia e antagonismo** (slide 17): un grafo che collega i nove principi, **verde** se si aiutano, **rosso** se si ostacolano.

![06-06 sinergia antagonismo](img/06-06%20sinergia%20antagonismo.svg)

| principio | sinergia con | antagonismo con |
|---|---|---|
| minimalità dei diritti | default sicuri, mediazione completa, isolamento | usabilità |
| default sicuri | minimalità, mediazione completa, isolamento | eterogeneità, usabilità |
| mediazione completa | minimalità, default sicuri, isolamento | usabilità |
| isolamento | minimalità, default sicuri, mediazione, defence in depth | usabilità |
| defence in depth | isolamento | usabilità, semplicità |
| semplicità | progetto aperto | eterogeneità, defence in depth |
| progetto aperto | usabilità, semplicità | (nessuno) |
| usabilità | progetto aperto | eterogeneità, minimalità, default sicuri, defence in depth, mediazione, isolamento |
| eterogeneità | (nessuno) | default sicuri, semplicità, usabilità |

Il grafo non va imparato linea per linea, va saputo **spiegare**. Tre esempi:

1. **minimalità e default sicuri, verde**: minimalità dice "dai solo il necessario", default sicuri dice "parti da niente". Partendo da zero si aggiunge solo il necessario.
2. **usabilità e mediazione completa, rosso**: controllare a ogni accesso rallenta, e l'utente può perdere di colpo l'accesso a ciò su cui sta lavorando.
3. **defence in depth e semplicità, rosso**: più contromisure vuol dire più elementi e più interazioni, quindi più punti di errore.

> [!WARNING]
> **Errore da non rifare**
>
> I due principi in conflitto con tutti gli altri sono **usabilità e semplicità**, non eterogeneità.

---

## 11. Ripasso a freddo

1. Minimalità dei diritti: definizione, whitelist o blacklist e perché, il tempo, RBAC (cos'è e perché si usa), il limite tecnologico.
2. Mediazione completa: definizione, cosa succede nei sistemi reali, l'esempio UNIX (quale system call controlla e quali no), come lo sfrutta un attaccante.
3. Default sicuri: definizione, le due varianti, perché il negato lascia in stato sicuro e il concesso no (chi avverte l'amministratore).
4. Default password: perché serve, perché è critica per rete e IoT (Mirai), uguale per tutti o diversa per istanza con il problema e l'esempio di ciascuna, perché le interfacce fidate vanno bene per il firewall e non per la telecamera.
5. Isolamento: cos'è, criterio delle zone, effetto, i tre vantaggi e l'attenzione sulla virtualizzazione.
6. I tre punti di vista sull'isolamento con un esempio ciascuno; il PC con Windows XP delle radiografie.
7. Defence in depth: le quattro idee della slide 9 (budget, attive insieme, fini non vendor, più difficile forzarne varie), l'altro nome, i cinque esempi e cosa hanno in comune.
8. Semplicità: le cinque leve, i due vantaggi, la citazione.
9. Progetto aperto: no security through obscurity, cosa resta segreto, il codice deve essere pubblico?, quando l'oscurità è ammessa.
10. Progetto aperto nella pratica: due ragioni per i prodotti diffusi, tre per tenere segreti quelli ad hoc; firewall commerciale con regole della clinica.
11. Usabilità: definizione, le tre reazioni degli utenti, cosa aiuta, con quali principi si collega.
12. Eterogeneità di vendor: perché conviene, a cosa è collegata, i due ostacoli. Differenza con l'eterogeneità di fini.
13. Compromesso: quali due principi sono contro tutti, fra cosa si cerca il compromesso. Spiegare una sinergia e due antagonismi del grafo.
