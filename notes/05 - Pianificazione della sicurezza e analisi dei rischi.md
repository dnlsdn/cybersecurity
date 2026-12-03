> Slides: 057_pianificazione.pdf (slide 1-35)

# 05 - Pianificazione della sicurezza e analisi dei rischi

Le note precedenti guardavano gli **attacchi** (software in [03 - Buffer overflow](03%20-%20Buffer%20overflow.md), rete in [04 - Vulnerabilità delle reti](04%20-%20Vulnerabilit%C3%A0%20delle%20reti.md)). Questa cambia prospettiva: un'organizzazione come **decide** cosa proteggere, quanto spendere e in che ordine? La risposta è un documento, il **piano di sicurezza**, e il suo cuore è l'**analisi dei rischi**.

Il filo:

1. cos'è il piano, perché si pianifica e si documenta, il ciclo PDCA;
2. le sezioni del piano: perimetro, policy, inventario;
3. l'analisi dei rischi: terminologia, $P = f \cdot I$, piano impatto-frequenza, trattamenti;
4. impatto massimo sostenibile, catastrofi, valutazione qualitativa;
5. tabella dei rischi, vincoli, scelta delle contromisure (esempio dell'auto);
6. responsabilità, piano di rientro, revisione, conflitti di interesse;
7. risposta agli incidenti, business continuity, disaster recovery.

**Esempio che torna in tutta la nota**: una piccola **clinica** con l'archivio dei pazienti, un sito per le prenotazioni e 5 PC.

> [!IMPORTANT]
> **Le tre idee da portare all'esame**
>
> 1. Il **rischio** non è la minaccia: è la **stima** di quanto conta per l'organizzazione una minaccia (un evento avverso possibile). Quantitativamente $P = f \cdot I$, perdita attesa annua.
> 2. Proattiva e reattiva non si distinguono da **quando** si mettono (tutte e due prima): la proattiva riduce la **frequenza**, la reattiva l'**impatto**. Trasferire sposta la **perdita** su un altro soggetto.
> 3. Oltre l'**impatto massimo sostenibile** un rischio non è mai accettabile, anche se rarissimo: si trasferisce, si evita o, per le catastrofi, si mitiga con BC e DR.

Collegamenti: [Cybersecurity - Indice](../README.md) · nota prima: [04 - Vulnerabilità delle reti](04%20-%20Vulnerabilit%C3%A0%20delle%20reti.md) · processo e quattro azioni (prevenzione, rilevazione, contrasto, recupero): [01 - Introduzione alla sicurezza e terminologia](01%20-%20Introduzione%20alla%20sicurezza%20e%20terminologia.md)

---

## 1. Il piano di sicurezza (slide 1-6)

Il **piano di sicurezza** di un'organizzazione è un **documento** che descrive come l'organizzazione affronta i suoi problemi di sicurezza (slide 2). Contiene:

1. una parte che dice **cosa si intende fare e quando**: il **piano in senso stretto**, detto **piano di rientro**;
2. molte altre informazioni su **tutto il processo di pianificazione**.

Quindi il piano di rientro è **una sezione** del piano di sicurezza, non un sinonimo.

**Perché pianificare** (slide 3):

1. capire **chi** deve fare **cosa** e **quando**;
2. predisporre i **piani finanziari**, cioè allocare i fondi per attuare il piano;
3. **razionalizzare gli interventi**: buoni risultati con spesa contenuta.

**Perché documentare** (slide 4):

1. **condividere** obiettivi e processi: in forma **sintetica** con i livelli direzionali, in forma **estesa** nel gruppo di sicurezza;
2. **capitalizzare** il lavoro, che diventa a sua volta un **asset**;
3. **tracciare il processo decisionale**: sapere **dove e perché** è stata presa una decisione, utile in **revisione e correzione**;
4. **verificare** il raggiungimento degli obiettivi. La catena: se non so quali **azioni** sono state prese non posso verificarne l'**efficacia**; se non posso verificarne l'efficacia non capisco se la sicurezza va **nella direzione giusta** e se devo **modificare** qualcosa.

**Ciclo (observe)-plan-do-check/study-act** (slide 5): approccio ciclico alla pianificazione e all'azione, **generale**, non nato per la sicurezza.

1. (**Observe**: osserva la condizione corrente);
2. **Plan**: stabilisci obiettivi e strategie;
3. **Do**: implementa il piano **su piccola scala**;
4. **Check/Study**: verifica i risultati;
5. **Act**: azione **su larga scala** per gli aspetti di successo, e ricomincia.

Il contrasto chiave è Do contro Act: prima si prova in piccolo, poi si estende solo ciò che ha funzionato.

**Contenuto tipico di un piano** (slide 6), che è l'indice del resto della nota:

1. (perimetro);
2. policy;
3. stato attuale: **inventario degli asset** e **analisi del rischio**;
4. vincoli;
5. contromisure;
6. **piano di rientro (o roadmap)**: applicazione delle contromisure per passare dalla situazione **attuale** a quella identificata come **ottimale**;
7. responsabilità (dell'applicazione del piano);
8. piano di revisione (del piano di sicurezza stesso);
9. piano di risposta agli incidenti, business continuity, disaster recovery: sono **tre** piani raggruppati in una voce.

![05-01 contenuto del piano e PDCA](img/05-01%20contenuto%20del%20piano%20e%20PDCA.svg)

---

## 2. Perimetro, policy, inventario (slide 7-9)

**Perimetro** (slide 7): il piano deve dire **per cosa** si pianifica la sicurezza (un sistema, una rete, un servizio, un dipartimento, una categoria di dati...). Sta tra parentesi perché non sempre ha una sezione sua: può essere chiaro **già dal titolo** ("pianificazione della sicurezza dei dati personali") oppure descritto in una **sezione apposita**.

**Policy** (slide 8): il **criterio** adottato dall'organizzazione in merito alla sicurezza.

1. È **contrattata con il management**.
2. È tipicamente un documento ad **elevato livello di astrazione**.
3. È **una delle parti più critiche** del piano perché è letta da **manager e decision makers**.

Dovrebbe descrivere:

1. gli **obiettivi ad alto livello**: priorità di certi aspetti rispetto ad altri (criticità di settori del business, normative applicabili). La **policy minima tipica** è la **conformità alla normativa**: GDPR, NIS, perimetro di sicurezza nazionale cibernetica;
2. la **responsabilità della gestione della pianificazione** (un gruppo, i manager...);
3. l'**impegno**: risorse operative e/o finanziarie.

Già dalla policy si cerca un **compromesso** tra:

1. **efficacia, costi, disagio agli utenti**;
2. **rigidità dei controlli** contro **deterrente e recovery**: bloccare in anticipo (prevenzione) oppure lasciare più libertà contando sul fatto che chi viola viene **scoperto e sanzionato** (deterrente) e che si sa **rimediare** (recovery).

**Stato attuale, o inventario** (slide 9): inventario delle risorse rilevanti per la sicurezza, gli **asset**: **dati, utenti, apparecchiature, servizi, contromisure già presenti**, ognuno con la sua **criticità** e il **rapporto** con gli altri. È un'analisi dello stato attuale.

> [!NOTE]
> **Clinica**
>
> Perimetro: "sicurezza dei dati dei pazienti". Policy minima: conformità al GDPR. Inventario: archivio referti (dati), medici e segretarie (utenti), 5 PC e un server (apparecchiature), sito prenotazioni (servizi), antivirus già installato (contromisura presente). Il sito usa il server, che contiene l'archivio: questi sono i rapporti.

> [!WARNING]
> **Errore da non rifare**
>
> La policy è critica perché la leggono **manager e decision makers**, non perché contiene il compromesso efficacia/costi/disagio: il compromesso è una cosa che si trova **dentro** la policy.

---

## 3. Analisi dei rischi (slide 10-15)

**Obiettivo** (slide 10): una **lista dei rischi correnti ordinata per importanza decrescente**. Ogni rischio ha una **descrizione testuale** e una **valutazione**:

1. **assoluta**: per esempio perdite attese in $/anno;
2. **relativa**: solo un ordinamento tra i rischi, per esempio con una scala numerica astratta.

È **fondamentale come input** alla progettazione delle contromisure ed è un **risultato intermedio notevole (milestone)**: l'input del **decision making**.

**Terminologia** (slide 11):

1. quando una **minaccia si concretizza** (attacco, virus, fault...) si parla di **evento avverso** o **incidente**;
2. il **rischio** è una **stima di quanto è importante** per l'organizzazione un certo evento avverso **possibile**, cioè una minaccia.

Gli elementi del rischio:

1. **impatto**: il danno, o la perdita economica, in caso di incidente;
2. **frequenza**: il numero di incidenti attesi nell'unità di tempo (per esempio un anno);
3. **trattabilità**: la possibilità di controllarne la frequenza o l'impatto.

**Valutazione quantitativa** (slide 12): obiettivo è la **valutazione economica della perdita**, cioè il **valore atteso della perdita nell'unità di tempo**:

$$P = f \cdot I$$

perdita attesa annua = valore atteso del numero di incidenti annui $\times$ impatto del singolo incidente. La trattabilità non entra nella formula.

> [!WARNING]
> **Errore da non rifare**
>
> Rischio $\neq$ minaccia. La minaccia è "un ransomware cifra l'archivio della clinica"; il rischio è la **stima** "ci costa circa X € all'anno" (o "alto"). E $P$ è una perdita **attesa annua**, un valore medio, non la perdita di un singolo incidente.

**Piano impatto-frequenza** (slide 13): ogni rischio è un punto con l'impatto in ascissa e la frequenza in ordinata. Approccio tipico: la perdita è **accettabile se minore di una soglia**, cioè sotto la curva $f \cdot I = \text{costante}$.

**Trattamento dei rischi** (slide 14). A fronte di un rischio si può:

1. **accettare**: non fare nulla, se il rischio è sufficientemente basso;
2. **mitigare sul fronte della frequenza**: contromisure **proattive** di tipo **tecnologico, procedurale o organizzativo** che riducono la **probabilità** dell'evento avverso (esempio: firewall);
3. **mitigare sul fronte dell'impatto**, in due modi:
   1. prepararsi all'incidente con contromisure **reattive** (tecnologiche, procedurali, organizzative) che ne riducono l'**impatto** (esempio: backup);
   2. **trasferire** la perdita su un altro soggetto: **assicurazione** o **consorzi di "mutuo soccorso"**;
4. **evitare**: non intraprendere l'attività che espone al rischio (darla in **outsourcing**, **cambiare business**).

**Trattamenti sul piano** (slide 15): i rischi trattati si spostano sul piano, e ogni zona ha il suo trattamento tipico. Frequenza alta e impatto basso: mitigare la frequenza (il punto scende). Frequenza bassa e impatto alto: mitigare l'impatto o trasferire (il punto va a sinistra). Entrambi alti: evitare. Entrambi bassi: accettare.

![05-03 proattiva reattiva trasferire](img/05-03%20proattiva%20reattiva%20trasferire.svg)

> [!WARNING]
> **Errore da non rifare (sbagliato due volte il 02-12-2026)**
>
> "Proattiva = prima, reattiva = dopo" è sbagliato: antivirus e backup si installano **entrambi prima** dell'incidente. La proattiva riduce la **frequenza** (l'incidente capita meno), la reattiva riduce l'**impatto** (capita lo stesso, ma fa meno danni). Nella clinica: antivirus e corso anti-phishing proattivi; copia notturna dell'archivio e server di riserva reattivi; polizza e consorzio con altre cliniche trasferimento (si trasferisce la **perdita**, non i dati). E il backup **non** riduce la frequenza della chiavetta persa: per quella servono divieto di USB, referti solo sul server, formazione.

---

## 4. Impatto massimo, catastrofi, valutazione qualitativa (slide 16-21)

**Impatto massimo sostenibile** (slide 16): spesso esiste un massimo impatto che l'organizzazione può tollerare **senza fallire** (per una banca: la perdita dei dati dei conti correnti). Sul piano è una **linea verticale**.

**Conseguenza** (slide 17): oltre quella linea il rischio non è accettabile **anche se la frequenza è bassissima** e $f \cdot I$ sta sotto la soglia. Lì si **trasferisce**, o si **evita** se anche la frequenza è alta.

**Catastrofi** (slide 18): eventi a **bassissima frequenza** e **altissimo impatto** (catastrofi naturali), con impatto **maggiore di quello sostenibile**. Trasferire può essere **difficile o troppo costoso** proprio per l'enormità dell'impatto (per le banche, rispetto alla perdita dei dati). Resta **mitigare l'impatto preparandosi**: **disaster recovery** e **business continuity**.

![05-02 piano impatto frequenza](img/05-02%20piano%20impatto%20frequenza.svg)

> [!NOTE]
> **Clinica**
>
> Impatto massimo: perdere tutto l'archivio dei pazienti, e la clinica chiude. Un terremoto che distrugge l'edificio è una catastrofe: rarissimo (sotto la soglia), ma oltre la linea rossa. Nessuno lo assicura a buon prezzo, quindi copia dei dati in un'altra città e sede di riserva.

**Limiti della valutazione quantitativa** (slide 19): stimare impatto $\times$ frequenza è spesso molto difficile:

1. è difficile **monetizzare** il valore dei beni (per esempio i **danni d'immagine**);
2. servono **statistiche e stime di frequenza**, difficilmente applicabili agli eventi a **frequenza molto bassa**.

**Valutazione qualitativa** (slide 20): metriche **non monetarie** (alto, medio, basso o scale numeriche astratte), utili per **comparare i rischi tra loro**. Il piano impatto-frequenza ha in questo caso **solo valore concettuale**: non ci sono numeri veri da metterci.

**Oggettività della valutazione qualitativa** (slide 21): sarebbe bello che persone diverse dessero la **stessa** valutazione. Il motivo è l'**omogeneità**:

1. all'interno di un **gruppo**;
2. **nel tempo**, se il personale cambia;
3. per **confrontare** analisi differenti, per esempio tra organizzazioni diverse.

Per questo servono **standard**: **interni** a un'organizzazione o **disponibili come prodotti**.

> [!NOTE]
> **Clinica**
>
> Quanto vale in euro "referti dei pazienti finiti online"? Non si sa: si scrive "impatto alto". Ma la segretaria dice "ransomware: alto" e il medico "medio": serve uno standard scritto, per esempio "alto = visite bloccate per più di un giorno".

---

## 5. Tabella dei rischi, vincoli, contromisure (slide 22-27)

**Risultato dell'analisi dei rischi** (slide 22): una **tabella** con le colonne:

1. **descrizione** del rischio;
2. **valutazione del rischio non trattato**, monetaria o astratta ma **omogenea per tutti i rischi**.

Si **ordina per rischio decrescente**. Può avere altre colonne (dipartimento interessato, responsabilità, approfondimenti da fare). Poi si **integra con le contromisure**, compilate nella fase di analisi e progetto: possono essere **più di una** per rischio (**alternative** tra cui scegliere) e per ciascuna si scrivono **rischio residuo, costo, tempi**.

| rischio | non trattato | contromisura | residuo | costo | tempi |
|---|---|---|---|---|---|
| ransomware sull'archivio | alto | alternativa 1: backup offline | medio | basso | 1 mese |
| | | alternativa 2: backup + antivirus gestito | basso | medio | 3 mesi |
| phishing alle segretarie | medio | corso anti-phishing | basso | basso | 2 settimane |
| chiavetta USB persa | basso | vietare le USB | molto basso | nullo | subito |

Le prime due colonne sono il risultato dell'analisi dei rischi; le altre si aggiungono in fase di progetto delle contromisure.

**Uso della tabella** (slide 23): è l'input di due fasi.

1. **Analisi e progettazione delle contromisure**, che sceglie tra le alternative. Gli strumenti del corso (firewall, controllo d'accesso, crittografia...) sono le **"primitive"** fondamentali di questa fase.
2. **Piano di rientro (roadmap)**: stabilisce **i tempi** per realizzare le contromisure. È il **piano in senso stretto**.

**Vincoli** (slide 24): vincoli generici che **tutte** le contromisure devono soddisfare. Esempi:

1. tutti gli operatori che accedono a dati personali devono essere **autenticati**;
2. tutti gli apparati devono essere forniti dal **vendor XYZ**;
3. tutti gli apparati devono essere **certificati CC almeno EAL3** (Common Criteria, vedi [01 - Introduzione alla sicurezza e terminologia](01%20-%20Introduzione%20alla%20sicurezza%20e%20terminologia.md));
4. **non si possono usare fingerprint reader**.

**Contromisure** (slide 25): la sezione è l'**output di una fase di progettazione** e dà i **dettagli** delle contromisure scelte. Se gli interventi sono importanti, si prevede un'**attività progettuale separata**:

1. **pianificazione indipendente**;
2. **progetti pilota** (il "Do" del PDCA);
3. un'**analisi dei rischi dedicata**, nota come **contingency plan**;
4. una **propria metodologia di sviluppo**.

**Criteri di scelta** (slide 26):

1. **costi**, più o meno espliciti: acquisto di apparati, acquisizione di competenze, consulenze, gestione, manutenzione, aggiornamento, impatto sulla produttività, usabilità. Il totale è il **total cost of ownership**;
2. **efficacia**, cioè **rischio residuo**: di quanto riduce il rischio? Ne **introduce altri**?

**Esempio del professore** (slide 27). Bene: autovettura da 20.000 €. Vulnerabilità: trasportabilità. Minaccia: furto.

| | senza antifurto | blocca-pedali | satellitare |
|---|---|---|---|
| furti su 100.000 auto | 1000 | 200 | 2 |
| $f$ (eventi avversi annui attesi) | 0,01 | 0,002 | 0,00002 |
| impatto economico annuo atteso | 200 € (rischio non trattato) | 40 € (residuo) | 0,4 € (residuo) |
| costo contromisura | - | 12 € (quota ammortamento) | 300 € |
| **costo annuo totale** | 200 € | **52 €** | 300,4 € |

Costo annuo totale = rischio residuo + costo della contromisura. Vince il **blocca-pedali**: il satellitare è il più efficace ma costa troppo.

![05-04 esempio auto](img/05-04%20esempio%20auto.svg)

**Nota della slide**: l'analisi va bene per un **ampio parco auto**, dove il singolo furto ha un impatto tollerabile. Chi possiede **una sola auto** potrebbe non tollerare neanche un furto: deve **trasferire il rischio con una polizza assicurativa**.

> [!WARNING]
> **Errore da non rifare (sbagliato due volte il 02-12-2026)**
>
> Chi ha una sola auto **non** risolve col satellitare: anche quello lascia 2 furti su 100.000, e un solo furto supera il suo impatto massimo sostenibile. Si **trasferisce** con l'assicurazione. E **contingency plan** è il nome dell'**analisi dei rischi dedicata** a un intervento importante, non dell'intervento (che è l'"attività progettuale separata").

---

## 6. Responsabilità, piano di rientro, revisione, conflitti (slide 28-32)

**Responsabilità** (slide 28): la responsabilità dell'attuazione è tipicamente **distribuita** e basata sull'**organigramma aziendale**:

1. **amministratori db**: sicurezza dei database;
2. **capi progetto**: dati del loro progetto;
3. **amministratore di rete**: sicurezza della rete;
4. **manager**: responsabili **indiretti**, cioè della supervisione delle persone direttamente responsabili.

**Piano di rientro o roadmap** (slide 29): mostra **quali attività** e **quando**. Dovrebbe:

1. dare **precedenza** al trattamento dei **rischi più importanti**;
2. **diluire l'impegno** (risorse finanziarie e umane) nel tempo, con **attuazione incrementale** delle contromisure più costose e rischiose;
3. **integrare** i piani delle azioni che hanno un **piano proprio**.

Vincolo: **compatibilità con gli altri piani aziendali** (finanziari, di business).

> [!WARNING]
> **Errore da non rifare**
>
> "Chi deve farlo" non è il piano di rientro: è la sezione **responsabilità**. Il piano di rientro dice cosa e quando.

**Revisione** (slide 30): il piano prevede **quando** va revisionato (ogni anno, ogni volta che si installa un nuovo servizio, ogni volta che cambia la normativa) e **chi** lo revisiona (internamente o in outsourcing).

**Conflitti di interesse** (slide 31-32): redazione, attuazione e revisione sono tutte impegnative (outsourcing o in-house?), ed è **fondamentale evitare conflitti di interesse**:

1. **redazione-revisione** allo stesso soggetto: potrebbe **accettare piani cattivi** per dimostrare di aver fatto un buon lavoro;
2. **redazione-attuazione** allo stesso soggetto: potrebbe **gonfiare i rischi** per vendere più contromisure.

![05-05 conflitti di interesse](img/05-05%20conflitti%20di%20interesse.svg)

> [!NOTE]
> **Clinica**
>
> La ditta che scrive il piano vende anche firewall: ha interesse a scrivere "rischio altissimo, servono tre firewall". Responsabilità: il tecnico esterno per la rete, il direttore sanitario come responsabile indiretto. Roadmap: prima il corso anti-phishing (costa poco), poi il backup offline, l'antivirus gestito più avanti.

---

## 7. Risposta agli incidenti, business continuity, disaster recovery (slide 33-35)

**Risposta agli incidenti** (slide 33): stabilisce le **procedure in caso di incidente**:

1. la **squadra** che si occupa del problema;
2. le **questioni legali**: **quando e se sporgere denuncia**, le **notifiche dovute per legge** (GDPR, NIS, perimetro di sicurezza nazionale cibernetica);
3. le attività per **mantenere le prove** (computer forensics);
4. il **log** delle attività di gestione degli incidenti;
5. come condurre le **relazioni con l'esterno** (per esempio con i clienti).

Stabilisce anche **cosa fare dopo**: revisione del **piano di sicurezza** e del **piano di risposta agli incidenti**.

**Business continuity plan e disaster recovery plan** (slide 34): si occupano delle minacce a **bassa probabilità e alto impatto**: epidemie, terremoti, incendi, inondazioni, uragani, interruzione dei servizi (elettricità, acqua...), terrorismo, cyber attack.

**Requisiti** (slide 35):

1. **insieme minimo di servizi** da mantenere;
2. **finestra temporale** entro cui i servizi devono tornare disponibili.

La soluzione può prevedere:

1. una **struttura organizzativa di gestione e comando** in caso di crisi;
2. **procedure di backup e ripristino**;
3. un **sito secondario**, **caldo** (già pronto a partire) o **freddo** (i locali ci sono, ma va allestito);
4. **comunicazione** tra sito primario e secondario;
5. **replica dei dati** tra primario e secondario;
6. **servizi disponibili** sul sito secondario.

![05-06 incidenti bc dr](img/05-06%20incidenti%20bc%20dr.svg)

> [!NOTE]
> **Clinica**
>
> Ransomware: tecnico e direttore sono la squadra; si notifica la violazione al Garante privacy (GDPR); il PC infetto non si formatta subito perché è una prova; si avvisano i pazienti; poi si rivedono i due piani. Business continuity: prenotazioni e referti (servizi minimi) devono ripartire entro 24 ore (finestra) dall'ambulatorio di riserva (sito secondario), con i dati replicati.

---

## 8. Ripasso a freddo

1. Piano di sicurezza e piano di rientro: differenza, chi contiene chi. Tre motivi per pianificare, quattro per documentare (con la catena azioni, efficacia, direzione).
2. Ciclo (O)PDCA: le fasi, differenza tra Do e Act, è nato per la sicurezza?
3. Le nove sezioni tipiche di un piano. Perché il perimetro è tra parentesi?
4. Policy: con chi è contrattata, livello, perché è critica, le tre cose che descrive, la policy minima, i due compromessi (cosa vuol dire deterrente).
5. Inventario: i cinque tipi di asset e cosa si indica per ciascuno.
6. Analisi dei rischi: obiettivo, valutazione assoluta e relativa, perché è una milestone.
7. Evento avverso e rischio: differenza. I tre elementi del rischio. La formula quantitativa e cosa non vi entra.
8. Piano impatto-frequenza: quando un rischio è accettabile, i quattro trattamenti con un esempio ciascuno, dove sta ognuno sul piano.
9. Proattiva, reattiva, trasferimento: cosa riducono. Classificare antivirus, copia notturna, polizza, corso anti-phishing, consorzio.
10. Impatto massimo sostenibile: perché un rischio rarissimo oltre la linea non è accettabile. Catastrofi: perché non si trasferiscono e cosa resta.
11. Limiti della valutazione quantitativa, valutazione qualitativa, oggettività (tre fronti, due tipi di standard).
12. Tabella dei rischi: colonne di base, ordinamento, cosa si aggiunge per ogni contromisura, le due fasi che usa. Cos'è un vincolo, quattro esempi.
13. Contromisure: cosa si prevede per un intervento importante (nome dell'analisi dedicata), i due criteri di scelta, il total cost of ownership.
14. Esempio dell'auto: calcolo del costo annuo totale, perché vince il blocca-pedali, cosa fa chi ha una sola auto e perché.
15. Responsabilità (organigramma, manager), le tre cose del piano di rientro e il suo vincolo, quando e chi rivede il piano, le due coppie in conflitto di interesse.
16. Risposta agli incidenti: le cinque voci e il dopo. BCP/DRP: minacce trattate, due requisiti, cosa può prevedere la soluzione, sito caldo e freddo.
