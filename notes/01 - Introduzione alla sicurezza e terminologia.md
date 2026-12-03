> Slides: 020_introSicurezzaTerminologia.pdf (slide 1-37)

# 01 - Introduzione alla sicurezza e terminologia

Il blocco che fissa il vocabolario di tutto il corso. Non c'è una tecnica da imparare: ci sono parole che torneranno in ogni lezione, e ognuna ha un significato preciso che va distinto da quello delle parole vicine. Il filo è questo:

1. la sicurezza si fa soprattutto con un **processo di gestione**, non comprando prodotti;
2. si protegge qualcosa rispetto a degli **obiettivi** (confidenzialità, integrità, disponibilità, più non ripudio e privacy);
3. il pericolo si descrive con una **catena di termini**: vulnerabilità, minaccia, exploit, attacco, intrusione;
4. ci si difende con **contromisure**, **policy** e **meccanismi**, e con azioni che si collocano **nel tempo** rispetto all'attacco;
5. tutto si regge su assunzioni di **fiducia**, che si possono rendere valutabili (**assurance**, **Common Criteria**).

> [!IMPORTANT]
> **Le tre catene del blocco**
>
> **Pericolo**: vulnerabilità + circostanze = minaccia → con un exploit, attacco → se riesce, intrusione.
> **Difesa**: la policy dice cosa è sicuro, il meccanismo la fa rispettare, la contromisura riduce probabilità o conseguenze.
> **Tempo**: prevenzione (prima), rilevazione (è in atto?), contrasto (durante), recupero (dopo).

Collegamenti: [Cybersecurity - Indice](../README.md) · nota dopo: [02 - Vulnerabilità del software - introduzione](02%20-%20Vulnerabilit%C3%A0%20del%20software%20-%20introduzione.md)

---

## 1. Cos'è la cybersecurity e perché occuparsene (slide 2-6)

### 1.1 Definizione

> [!IMPORTANT]
> **Cybersecurity**
>
> La pratica di **proteggere risorse informatiche da eventi avversi**.

Le risorse e gli eventi avversi tipici:

| Risorsa | Eventi avversi |
|---|---|
| dati | modifiche o accessi malevoli, perdita dei dati |
| sistemi hardware e software, anche personali | infezioni da malware |
| reti | intrusioni, uso delle reti per scopi malevoli |

### 1.2 Il principio fondamentale: processo, non prodotto

La sicurezza di un sistema informatico dipende:

1. **molto dal processo** con cui il sistema viene gestito: pianificazione, analisi dei rischi, gestione dei sistemi, formazione del personale;
2. **poco dagli specifici prodotti** adottati: quale firewall, quale antivirus.

Un firewall ottimo, configurato male, su una rete di cui nessuno ha analizzato i rischi, gestito da personale che apre ogni allegato, non protegge nulla. Un firewall qualsiasi dentro un processo ben fatto funziona.

> [!WARNING]
> **Il processo non è la lista delle azioni di sicurezza**
>
> Il processo di gestione ha quattro voci: **pianificazione, analisi dei rischi, gestione dei sistemi, formazione del personale**. Non va confuso con le quattro **azioni** di sicurezza (prevenzione, rilevazione, contrasto, recupero, sezione 8), che descrivono *quando* si interviene rispetto a un attacco. È l'errore fatto due volte nel ripasso del 29-09-2026.

![01-05 processo e azioni](img/01-05%20processo%20e%20azioni.svg)

### 1.3 Perché contano gli aspetti metodologici

La tecnologia cambia, ma certi punti fermi di metodo restano. Servono a:

1. comprendere vulnerabilità e rischi;
2. adottare contromisure efficaci, economiche, scalabili, gestibili, usabili;
3. pianificare azioni organiche, non interventi sparsi;
4. studiare problemi nuovi con gli stessi strumenti.

Per questo il corso insiste sulla terminologia: è la parte che non invecchia.

### 1.4 Perché occuparsi di cybersecurity

Due motivi, più un'osservazione:

1. **evitare danni economici**;
2. **conformità alle leggi** (compliance). Esempi:
    1. **GDPR**, per il trattamento dei dati personali;
    2. **NIS2**, per infrastrutture e servizi critici;
    3. **Perimetro Nazionale di Sicurezza Cibernetica**, la normativa italiana.

L'osservazione: il motore principale del mercato della sicurezza è la **paura**. Si compra sicurezza dopo un incidente visto da vicino, o per timore di una sanzione.

### 1.5 Chi deve occuparsene

1. le **imprese**;
2. la **pubblica amministrazione** e gli enti pubblici;
3. **chiunque usi sistemi informatici per scopi economicamente o socialmente rilevanti**, anche senza fine di lucro.

Il filtro del terzo punto è la rilevanza, non la dimensione. I due esempi delle slide:

1. l'università: quanto vale il sistema di paghe e stipendi dell'ateneo?
2. lo studente che scrive la tesi: quanto vale il file `tesi.doc` il giorno prima della consegna?

---

## 2. Obiettivi della sicurezza (slide 8-9)

![01-01 obiettivi della sicurezza](img/01-01%20obiettivi%20della%20sicurezza.svg)

Gli obiettivi sono **cinque**: i tre classici più due.

> [!IMPORTANT]
> **I tre classici (CID, in inglese CIA)**
>
> **Confidenzialità** (o riservatezza, segretezza): i dati sono letti solo da chi è autorizzato.
> **Integrità**: i dati, la loro origine e i sistemi non sono stati alterati.
> **Disponibilità**: dati e servizi sono disponibili per accesso e uso.

L'integrità ha **tre accezioni**, e due hanno un nome proprio:

| Integrità | Significato | Altro nome |
|---|---|---|
| dei dati (in senso stretto) | i dati non sono stati modificati in maniera incontrollata | - |
| dell'origine | l'origine dei dati è certa | **autenticazione** |
| dei sistemi | il sistema non è stato manomesso | **non compromissione** |

I due obiettivi in più:

1. **non ripudio**, della ricezione e della trasmissione: chi ha ricevuto o spedito un messaggio non può negarlo. Alcuni lo considerano una forma di integrità;
2. **privacy**: non è un obiettivo nuovo, è confidenzialità, integrità e disponibilità **applicate al trattamento dei dati personali**, e la impone la legge (Regolamento UE 2016/679, il GDPR).

---

## 3. Hacker (slide 10)

L'**hacker** è un esperto di vulnerabilità e attacchi, **non necessariamente malevolo**. In italiano la parola ha quasi sempre un'accezione negativa, in inglese no. Termini correlati: cracker, hacktivist, white hat, black hat, gray hat, blue hat, script kiddies, lamer.

---

## 4. Minacce e affini (slide 11-13)

![01-02 catena dei termini](img/01-02%20catena%20dei%20termini.svg)

Sono i termini più usati del corso, e si capiscono meglio come catena che come elenco.

> [!IMPORTANT]
> **Vulnerabilità**
>
> Un problema **hardware, software, di configurazione o di procedura** che **rende possibile** un uso improprio di dati o risorse hardware e software.

Due dettagli: i tipi sono **quattro**, e i due non tecnici (configurazione e procedura) sono quelli che si dimenticano; il verbo è **rende possibile**, cioè se nessuno la sfrutta non succede niente.

> [!IMPORTANT]
> **Minaccia (threat)**
>
> Un **insieme di circostanze potenzialmente pericolose**.

Esempio delle slide: un **bug del browser**, assieme alla **possibilità di navigare liberamente su Internet**, costituisce una minaccia per i dati degli utenti. Né il bug da solo né la navigazione libera da sola bastano: la minaccia nasce dalla somma.

$$\text{minaccia} = \text{vulnerabilità} + \text{circostanze che permettono di raggiungerla}$$

Nella nota 02 la stessa idea diventa precisa per il software: la circostanza è l'input che arriva da una **sorgente non fidata**.

> [!IMPORTANT]
> **Exploit, attacco, intrusione**
>
> **Exploit** (exploitation): la procedura per sfruttare una vulnerabilità.
> **Attacco**: tentativo di violazione di confidenzialità, integrità o disponibilità **tramite l'exploitation** di una vulnerabilità.
> **Intrusione** o **incidente**: un attacco riuscito.

L'ordine logico è quindi vulnerabilità → exploit → attacco → intrusione: l'exploit sta dentro l'attacco.

Due intrusioni con un nome proprio:

1. **privilege escalation**: l'attaccante guadagna accesso a risorse che normalmente gli sono precluse. È già **un attacco andato a buon fine**, non un tentativo;
2. **root compromise**: l'attaccante ha ottenuto il **pieno controllo di una macchina**. È il caso estremo della privilege escalation.

---

## 5. Threat model (slide 14)

> [!IMPORTANT]
> **Threat model**
>
> Specifica "formalmente" due cose:
> 1. **che cosa significa "attacco eseguito con successo"**, cioè quando la sicurezza è violata;
> 2. **cosa può fare l'attaccante**, cioè le sue capacità.

Gancio: **cosa vuol dire vincere, e con quali mosse**.

Usi:

1. **analisi del rischio**;
2. **prove "formali" di sicurezza**, cioè dimostrazioni, negli ambiti di **ricerca e certificazione**.

Senza threat model la frase "questo sistema è sicuro" non ha significato: sicuro contro chi, e rispetto a cosa?

---

## 6. Contromisure (slide 15)

Dette anche misure preventive o controlli.

> [!IMPORTANT]
> **Contromisura**
>
> Procedura, installazione hardware o software, configurazione o altro, atta a:
> 1. **diminuire la probabilità** che una minaccia dia luogo a un attacco, oppure
> 2. **limitarne le conseguenze**.

![01-03 contromisura due leve](img/01-03%20contromisura%20due%20leve.svg)

Gancio: **meno probabile, o meno grave**. Un backup non impedisce un ransomware, ma limita cosa si perde: è una contromisura della seconda leva.

L'esempio delle slide mostra che una contromisura non si giudica solo sull'efficacia:

1. installare un **firewall** protegge una intranet da attacchi semplici;
2. **scollegare la intranet da Internet** è più efficace, ma gli utenti non la gradiscono.

L'usabilità è un costo, e una contromisura che nessuno sopporta verrà aggirata.

---

## 7. Soggetti, oggetti, diritti, policy, meccanismi (slide 16-20)

![01-04 soggetti oggetti policy meccanismi](img/01-04%20soggetti%20oggetti%20policy%20meccanismi.svg)

### 7.1 Soggetti, oggetti e diritti

> [!IMPORTANT]
> **Le tre parole dell'accesso**
>
> **Soggetto**: chi (o cosa) accede a una risorsa, in modo lecito o illecito, **anche inconsapevolmente**.
> **Oggetto**: una risorsa da proteggere.
> **Diritti**: le operazioni che il soggetto può compiere lecitamente sull'oggetto.

I diritti hanno due nomi, a seconda del punto di vista:

1. dal lato del soggetto sono **privilegi**;
2. dal lato dell'oggetto sono **permessi**.

Esempio Unix: i processi di root possono cancellare qualsiasi file. Soggetto: un qualsiasi processo dell'utente root. Oggetto: un qualsiasi file. Diritto: cancellazione.

### 7.2 L'analogia con la programmazione a oggetti

La terminologia ricorda la OOP (dove anche i soggetti sono oggetti). Nella chiamata a metodo:

| Sicurezza | OOP |
|---|---|
| soggetto | il chiamante |
| oggetto | il chiamato |
| operazione | il metodo |

Nella OOP standard però **non ci sono diritti**: chiunque abbia il riferimento chiama il metodo. Le varianti di chiamata **con diritti** sono: web services, remote procedure call, smart contract, system call.

### 7.3 Policy e meccanismo

> [!IMPORTANT]
> **Policy**
>
> Un insieme di regole che stabiliscono **quali soggetti hanno quali diritti su quali oggetti**. Definisce il concetto di sicurezza in un certo contesto (un sistema, un'organizzazione).

In certi contesti, per esempio nella pianificazione, la parola ha un significato più ampio. Una policy si può esprimere in linguaggio naturale, con un modello matematico o con un linguaggio ad hoc.

> [!IMPORTANT]
> **Meccanismo**
>
> Ciò che **per progetto ha lo scopo di far rispettare la policy**.

Esempio: autenticazione più controllo di accesso sui file realizzano la protezione dei file tra gli utenti in Windows e in Unix.

> [!WARNING]
> **Il meccanismo non spiega come usare la policy**
>
> La policy dice **cosa** è sicuro, il meccanismo lo **applica**. L'errore del ripasso era descrivere il meccanismo come "ciò che specifica come usare la policy".

---

## 8. Azioni di sicurezza e resilienza (slide 21-24)

![01-06 azioni nel tempo e resilienza](img/01-06%20azioni%20nel%20tempo%20e%20resilienza.svg)

Le azioni si distinguono per **quando** avvengono rispetto a un evento avverso:

| Azione | Quando | Cosa fa | Esempio delle slide |
|---|---|---|---|
| **prevenzione** (prevention) | prima | riduce impatto o probabilità dell'evento | installare un antivirus |
| **rilevazione** (detection) | in un certo momento | accerta se un evento avverso, per esempio una violazione della policy, è in atto | - |
| **contrasto** (contrast) | durante | fronteggia l'evento mentre avviene | cambiare la configurazione del firewall per bloccare il traffico malevolo |
| **recupero** (recovery) | dopo | ripristina la normale operatività | - |

Del recupero contano **tempo e costo**, e certe azioni preventive li riducono o li annullano (di nuovo il backup).

**La prevenzione è spesso meglio degli altri approcci, ma** può essere:

1. non percorribile;
2. troppo costosa;
3. non sostenibile per l'usabilità del sistema.

### 8.1 Resilienza e fail-over

Non sono azioni, sono **caratteristiche del sistema**.

> [!IMPORTANT]
> **Resilienza**
>
> La capacità di un sistema di **continuare a funzionare in presenza di problemi**, attacchi ma anche guasti. È un modo di assicurare la **disponibilità**.

**Fail-over**: un'azione automatica per recuperare da un problema (per esempio un guasto) e, per estensione, i meccanismi che la rendono possibile. Esempio classico: un server di riserva che prende il posto di quello principale quando cade.

---

## 9. Pianificazione (slide 25)

Un insieme di procedure che prevedono:

1. una **valutazione dei rischi e dei costi**;
2. la **scelta** delle eventuali contromisure;
3. un **piano di attuazione** delle contromisure scelte;
4. eccetera.

È la prima voce del processo di gestione della sezione 1.2.

---

## 10. Fiducia, zone e assurance (slide 26-31)

### 10.1 Ogni azione di sicurezza si basa sulla fiducia

Si assume che certi sistemi si comportino correttamente, che certe pratiche siano adeguate ed eseguite bene, che certe persone si comportino come previsto, persino che non vada via la corrente.

Anche policy e meccanismi poggiano su assunzioni:

1. della **policy** assumiamo che dica chiaramente quando il sistema è in uno stato sicuro, e che modelli correttamente i requisiti;
2. del **meccanismo** assumiamo che applichi correttamente la policy e che funzioni correttamente.

L'esempio della **patch**: l'amministratore che la installa sta assumendo che

1. la patch risolva davvero la vulnerabilità;
2. nessuno l'abbia modificata tra produttore e amministratore;
3. il produttore l'abbia testata a fondo;
4. l'ambiente di test del produttore corrisponda a quello d'uso;
5. l'installazione vada a buon fine;
6. il compilatore usato dal produttore non abbia bug;
7. e così via.

Il senso: la catena delle assunzioni non finisce mai, si decide solo dove fermarsi.

### 10.2 Zone fidate

![01-07 zone e threat model](img/01-07%20zone%20e%20threat%20model.svg)

> [!IMPORTANT]
> **Zona e zona fidata**
>
> **Zona**: un perimetro che identifica un insieme di soggetti, di solito in modo informale e implicito (es. "la intranet dell'azienda" vuol dire i computer e le persone che ci lavorano).
> **Zona fidata** (trusted zone): una zona in cui si assume che **non ci sia un attaccante**.

Il legame con il threat model: **nelle zone fidate il threat model non prevede un attaccante, altrove sì**.

### 10.3 Assurance

Quantificare la fiducia è difficile. L'**assurance** è l'insieme di pratiche con cui un sistema o un processo viene creato e gestito in modo da **facilitare la valutazione di quanto ci si possa fidare**. Prevede procedure adeguate di:

1. specifica dei requisiti;
2. progetto;
3. implementazione;
4. valutazione (certificazione).

Un sistema che adotta criteri di assurance passa tipicamente una **certificazione**, che raccoglie le evidenze del fatto che ci si possa fidare di esso.

---

## 11. Common Criteria (slide 32)

I **Common Criteria for Information Technology Security Evaluation** sono lo standard più noto per la certificazione di sicurezza informatica, e sono molto generali.

![01-08 common criteria](img/01-08%20common%20criteria.svg)

| Documento | Cosa descrive |
|---|---|
| **Target of Evaluation** (ToE) | cosa viene valutato |
| **Security Target** (ST) | le funzioni di sicurezza da valutare, dipende dal ToE |
| **Protection Profile** (PP) | funzioni di sicurezza specificate in modo generico per una classe di ToE (es. i firewall); viene richiamato e integrato dal Security Target |
| **Evaluation Assurance Level** (EAL) | quanto possiamo essere fiduciosi che il ToE rispetti il ST; è un "numero", es. EAL4+ |

---

## 12. La sicurezza nelle organizzazioni: SOC e CSIRT (slide 33)

| Sigla | Cos'è |
|---|---|
| **SOC**, Security Operation Center | persone, processi e strumenti che monitorano e migliorano la sicurezza delle informazioni di un'organizzazione e ne curano la conformità alle norme |
| **CSIRT** (Computer Security Incident Response Team) o **CERT** (Computer Emergency Response Team) | squadra di esperti che gestisce gli incidenti; tradizionalmente raccoglie anche informazioni sulle vulnerabilità; può far parte di un SOC |

Il ruolo dei CERT nella gestione delle vulnerabilità è sviluppato nella nota 02, sezione 9.

---

## 13. Safety e security, sistemi cyberfisici (slide 34-37)

### 13.1 Due parole, una traduzione

| | Security | Safety |
|---|---|---|
| incidenti | causati **volontariamente** | causati da **eventi accidentali** |
| esempio: centrale nucleare | misure **antiterrorismo** | misure **antisismiche** |
| persone e luoghi | sorveglianza | sicurezza sul lavoro (Legge 626/94) |

In italiano entrambe si traducono con "sicurezza", per questo il corso usa i termini inglesi. La safety si usa tipicamente per infrastrutture, veicoli e attrezzature materiali.

Aspetti comuni, e quindi propri anche della cybersecurity: incidenti, rischi e analisi dei rischi, contromisure, policy, pianificazione, prevenzione, resilienza, normative, standard, certificazioni.

### 13.2 Sistemi cyberfisici

Un **sistema cyberfisico** integra caratteristiche informatiche e fisiche: termostati, semafori, sistemi di controllo industriali. Argomenti correlati: IoT, Industry 4.0, protezione delle infrastrutture critiche.

La **cyberphysical security** è ottenere security e safety fisica per mezzo della cybersecurity: un malware nel sistema di controllo di un semaforo può mettere in pericolo vite umane.

La data da ricordare è il **2010, Stuxnet**: l'inizio dell'uso di malware come **arma** contro infrastrutture e sistemi industriali o militari fisici. Da lì nascono minacce e contromisure cyberfisiche (la chiavetta USB come vettore, l'**airgap** come difesa) e il concetto di **Advanced Persistent Threat**.

---

## 14. Ripasso a freddo

Rispondi prima di aprire. Le domande sono costruite sugli errori fatti nel ripasso del 29-09-2026; la prima è l'errore ricorrente.

<details><summary>1. La sicurezza dipende molto dal processo di gestione: quali sono le quattro voci del processo?</summary>

**Pianificazione, analisi dei rischi, gestione dei sistemi, formazione del personale**. Non prevenzione, rilevazione, contrasto, recupero: quelle sono le azioni di sicurezza.

</details>

<details><summary>2. Da cosa dipende poco la sicurezza?</summary>

Dagli **specifici prodotti** adottati (quale firewall, quale antivirus). Gancio: processo, non prodotto.

</details>

<details><summary>3. Tre normative citate come esempi di compliance.</summary>

**GDPR** (dati personali), **NIS2** (infrastrutture e servizi critici), **Perimetro Nazionale di Sicurezza Cibernetica** (Italia).

</details>

<details><summary>4. Chi deve occuparsi di cybersecurity? Qual è il filtro del terzo gruppo?</summary>

Imprese, pubblica amministrazione, chiunque usi sistemi informatici **per scopi economicamente o socialmente rilevanti**, anche senza lucro. Esempi: stipendi dell'ateneo, `tesi.doc` il giorno prima della consegna.

</details>

<details><summary>5. Quanti sono gli obiettivi della sicurezza? Quali?</summary>

**Cinque**: confidenzialità, integrità, disponibilità, non ripudio, privacy.

</details>

<details><summary>6. Le tre accezioni dell'integrità e i due nomi alternativi.</summary>

Dei dati; dell'origine (**autenticazione**); dei sistemi (**non compromissione**).

</details>

<details><summary>7. Definizione di vulnerabilità: i quattro tipi e il verbo.</summary>

Problema **hardware, software, di configurazione o di procedura** che **rende possibile** un uso improprio di dati o risorse.

</details>

<details><summary>8. Definizione di minaccia ed esempio completo.</summary>

Insieme di circostanze **potenzialmente** pericolose. **Bug del browser + navigazione libera** su Internet = minaccia per i dati degli utenti.

</details>

<details><summary>9. Exploit, attacco, intrusione: ordine e definizioni.</summary>

Exploit: procedura per sfruttare una vulnerabilità. Attacco: tentativo di violare C, I o D **tramite l'exploitation**. Intrusione o **incidente**: attacco riuscito.

</details>

<details><summary>10. La privilege escalation è un tentativo o un'intrusione?</summary>

Un'intrusione: le slide la definiscono **un attacco andato a buon fine**.

</details>

<details><summary>11. Cosa specifica un threat model? A cosa serve?</summary>

Cosa significa **"attacco eseguito con successo"** e **cosa può fare l'attaccante**. Serve per l'**analisi del rischio** e per le **prove formali** di sicurezza (ricerca e certificazione).

</details>

<details><summary>12. Le due leve di una contromisura.</summary>

**Diminuire la probabilità** che una minaccia dia luogo a un attacco, oppure **limitarne le conseguenze**. Gancio: meno probabile, o meno grave.

</details>

<details><summary>13. I diritti visti dal soggetto e visti dall'oggetto.</summary>

Dal soggetto **privilegi**, dall'oggetto **permessi**.

</details>

<details><summary>14. Differenza tra policy e meccanismo.</summary>

Policy: regole su quali soggetti hanno quali diritti su quali oggetti, definisce cosa è sicuro. Meccanismo: ciò che **per progetto la fa rispettare** (es. autenticazione + controllo di accesso sui file).

</details>

<details><summary>15. La resilienza è un'azione di sicurezza? Che obiettivo serve?</summary>

No, è una **caratteristica del sistema**: continuare a funzionare in presenza di problemi, anche guasti. Serve la **disponibilità**. Il fail-over è il suo meccanismo tipico.

</details>

<details><summary>16. Safety e security: differenza ed esempio della centrale nucleare.</summary>

Security: incidenti volontari (**antiterrorismo**). Safety: eventi accidentali (**antisismica**).

</details>

<details><summary>17. Zona fidata e threat model.</summary>

Zona: perimetro che identifica un insieme di soggetti. Nella zona fidata si assume che **non ci sia un attaccante**; altrove il threat model lo prevede.

</details>

<details><summary>18. ToE, ST, PP, EAL in una riga ciascuno.</summary>

ToE: cosa si valuta. ST: funzioni di sicurezza da valutare per quel ToE. PP: funzioni generiche per una classe di ToE, integrato dal ST. EAL: quanto ci si può fidare che il ToE rispetti il ST (es. EAL4+).

</details>
