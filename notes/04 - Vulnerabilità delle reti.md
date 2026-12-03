> Slides: 050_vulnerabiliyNetwork.pdf (slide 1-48)

# 04 - Vulnerabilità delle reti

Il blocco precedente ([03 - Buffer overflow](03%20-%20Buffer%20overflow.md)) guardava le vulnerabilità del **software**. Questo guarda quelle della **rete**, e in particolare quelle che stanno nei **protocolli** stessi: anche un'implementazione perfetta è attaccabile, perché il difetto sta nelle regole.

Il filo va dal più vicino al più lontano:

1. perché i protocolli sono insicuri, e quando questo è davvero una minaccia (**presenza** sulla LAN);
2. dentro la LAN: **MAC flood**, **ARP poisoning**, **MitM**, DoS, **IP spoofing**;
3. attacchi a **TCP**: reset, session hijacking, MitM attivo;
4. **DNS**: spoofing, cache poisoning, pharming, vulnerabilità di **Kaminsky**, **DNSSEC**;
5. **DDoS**: SYN flood e DNS amplification;
6. **route hijacking** e il MitM inter-dominio su BGP (il "biggest security hole").

> [!IMPORTANT]
> **Le tre idee da portare all'esame**
>
> 1. I protocolli in chiaro e non autenticati sono una minaccia solo se l'attaccante è **presente** su una LAN attraversata dal traffico (fisicamente o controllando una macchina) e il traffico è **sniffabile**.
> 2. Quasi tutti gli attacchi locali si reggono sull'**ARP poisoning**: le cache ARP accettano reply mai richieste (stateless), quindi Cindy si mette in mezzo e da lì legge, modifica, blocca o ruba sessioni.
> 3. Su Internet non c'è ARP: per DNS si indovinano i campi della risposta (Kaminsky), per il routing si annunciano rotte false (hijacking, con l'AS-path per tenere pulito il ritorno).

Collegamenti: [Cybersecurity - Indice](../README.md) · nota prima: [03 - Buffer overflow](03%20-%20Buffer%20overflow.md)

---

## 1. Apparati e protocolli vulnerabili (slide 1-4)

Un apparato di rete può essere vulnerabile per due ragioni molto diverse (slide 2):

1. **implementazione**: lo standard lascia un margine di decisione al progettista e il produttore implementa male il protocollo, oppure il **firmware** ha bug (per esempio un buffer overflow). È colpa di quel prodotto: cambiando marca il problema sparisce;
2. **protocollo**: il difetto sta nelle regole, quindi colpisce tutte le implementazioni, anche quelle scritte bene.

Il corso si concentra sul secondo tipo: vulnerabilità delle reti non legate all'implementazione o al software.

**Perché i protocolli non includono la sicurezza** (slide 3): mettere la sicurezza in un protocollo significa **costringere tutte le implementazioni** a realizzarla (router, stampanti, sensori...). È costoso, inefficiente e non sempre necessario.

**Protocolli in chiaro e non autenticati** (slide 4), due problemi:

1. **leggere**: con uno sniffer (Wireshark, ex Ethereal) si ricostruiscono le sessioni TCP e si trovano le password; strumenti più sofisticati: `ettercap`, `dsniff` (`sudo apt-get install ...`);
2. **scrivere**: è facile inserire pacchetti in rete facendo credere che li abbia inviati un'altra macchina.

---

## 2. Presenza, sniffabilità e MAC flood (slide 5-8)

Un protocollo vulnerabile è spesso una minaccia **solo se l'attaccante è "presente" su una LAN per cui passa il traffico vulnerabile** (slide 5). Da un punto qualsiasi di Internet non si vede niente.

"Presente" significa:

1. **presenza fisica**: collegamento Ethernet o WiFi;
2. **controllo remoto** di una macchina di quella LAN (Windows, Unix, apparato di rete).

**Zone critiche**: la LAN dell'utente, la LAN di una server farm (es. web hosting), la LAN di un ISP intermedio.

![04-01 presenza e zone critiche](img/04-01%20presenza%20e%20zone%20critiche.svg)

Queste vulnerabilità sono minacce solo se (slide 6):

1. **non ci fidiamo dell'ambiente**;
2. il traffico è **sniffabile**: facile nelle reti vecchie, inerentemente broadcast (10base2, 10baseT con hub); "leggermente più complesso" nelle reti switched.

### 2.1 Reti switched e MAC flood (slide 7-8)

Lo **switch** impara dai frame il MAC **mittente** e la porta di arrivo, e lo scrive nella **source address table**. Poi inoltra ogni frame solo sulla porta del MAC **destinatario**; se il destinatario non è in tabella lo inonda su tutte le porte. Per questo si dice che in una rete switched non si sniffa quasi nulla, ma "purtroppo le reti switched sono molto vulnerabili".

**MAC flood**: l'attaccante manda moltissimi frame con MAC mittenti finti e sempre diversi. Quando la tabella è **satura**, lo switch non sa più su quale porta stanno i destinatari veri e **si comporta come un hub**: lo sniffer vede tutto.

![04-02 mac flood](img/04-02%20mac%20flood.svg)

È **molto invasivo**:

1. alcuni switch vanno in **crash** (diventa anche un DoS);
2. le **spie** dello switch segnalano traffico molto intenso.

> [!WARNING]
> **Errore da non rifare**
>
> Lo switch inonda perché non sa su che porta sta il **destinatario**. Il mittente serve solo a riempire la tabella. E la source address table è dello **switch**: non va confusa con la ARP cache degli host.

---

## 3. Terminologia, ARP poisoning e Neighbor Discovery (slide 9-12)

**Terminologia** (slide 9):

1. **spoofing** o **forgery** (quasi sinonimi): cambiamento illecito di dati, tipicamente in rete, in campi di pacchetti o messaggi, per esempio l'indirizzo sorgente;
2. **poisoning**: alterazione di una **cache** o di un altro stato.

### 3.1 ARP poisoning (slide 10-11)

ARP traduce un IP nel MAC: **request** in broadcast ("chi ha questo IP?"), **reply** al richiedente ("ce l'ho io, ecco il MAC"); la coppia va nella **ARP cache**.

Le implementazioni di ARP sono **stateless**, da standard praticamente tutte: aggiornano la cache **ogni volta che ricevono una reply, anche se non hanno inviato alcuna request**. Si avvelena quindi la cache con **reply gratuite**, ripetute perché le righe scadono.

1. L'attacco è **visibile** dalla macchina avvelenata con `arp -a` (due IP con lo stesso MAC).
2. Le **entry statiche** risolvono il problema (ARP non le sovrascrive), ma **rendono la vita impossibile**: vanno aggiornate a mano su ogni macchina a ogni cambio.

Per mettersi in mezzo Cindy avvelena **tutti e due**: ad Alice "IP di Bob → MAC di Cindy", a Bob "IP di Alice → MAC di Cindy". Cindy **fa da router**, anche se ha una sola interfaccia.

![04-03 arp poisoning](img/04-03%20arp%20poisoning.svg)

### 3.2 IPv6: Neighbor Discovery (slide 12)

Prima o poi ARP diventerà legacy: IPv6 usa **Neighbor Discovery** (RFC 4861). **Neighbor Solicitation ≡ ARP request**, **Neighbor Advertisement ≡ ARP reply**. Stesso comportamento (cache, stateless), quindi **stessi problemi di sicurezza**. La versione sicura è **SeND** (Secure Neighbor Discovery).

---

## 4. MitM, DoS e IP spoofing (slide 13-16)

### 4.1 Man in the Middle (slide 13-14)

1. **MitM passivo**: solo **sniffing**;
2. **MitM attivo**: anche **modifica** dei dati.

Il poisoning è il modo per **entrare in mezzo**; passivo e attivo dicono **cosa si fa dopo** con i dati.

Il MitM attivo è **semplice su UDP** (ogni datagramma è indipendente: si modifica e si ricalcola il checksum) e **complesso su TCP**, per la gestione dei **numeri di sequenza** (TCP numera ogni byte; vedi 5.3).

**Attivo o passivo per livello** (slide 14): un MitM può essere attivo sotto un certo livello e passivo sopra. L'ARP poisoning è **attivo ai livelli 1 e 2** (cambia i MAC), **non tocca gli indirizzi di livello 3** (può alterare o no TTL e checksum IP) e si può usare per uno sniffing **passivo** dei dati UDP (livello 4).

### 4.2 DoS in LAN (slide 15)

1. Su tutta la LAN raramente si satura la rete: è più facile **saturare le risorse dei calcolatori**. Esempio: **broadcast storm**, perché per le macchine **ogni broadcast ricevuto è un interrupt**.
2. Una **singola macchina** si inibisce con l'ARP poisoning (avvelenando gli altri con "IP della vittima → MAC di Cindy"): si dirotta tutto il traffico senza instradarlo, oppure lo si instrada **selettivamente**.

### 4.3 IP address spoofing (slide 16)

L'IP è facile da cambiare per impersonare un'altra macchina; con l'ARP poisoning la proprietaria dell'IP viene neutralizzata (DoS della singola macchina). La risposta però **non arriva mai** a Cindy, a meno di **ARP poisoning di C su B**. Si fa anche su Internet, ma lì per ricevere la risposta bisogna **attaccare il routing** (sezione 8).

---

## 5. Attacchi a TCP (slide 17-21)

### 5.1 TCP reset (slide 17-18)

Una sessione TCP attiva si butta giù "resettando" una delle due parti con un pacchetto forgiato che ha:

1. la **quadrupla** corretta <IP, porta, IP, porta>;
2. il flag **RST** attivo;
3. un **numero di sequenza** scelto opportunamente (dentro la finestra attesa).

Il checksum non va indovinato: lo calcola l'attaccante. **Funziona anche su Internet**, perché non ha bisogno di risposta.

Le sessioni TCP più critiche sono quelle di **BGP**, il protocollo con cui gli AS si scambiano le rotte: il loro reset fa sparire le rotte imparate e rende **irraggiungibili intere porzioni di Internet**. Contromisura: **estensione MD5 di Cisco**, un'estensione di TCP che **autentica l'header** con una chiave condivisa; è un metodo generale ma usato solo per BGP.

### 5.2 TCP session hijacking (slide 19-20)

Obiettivo: trasformare la sessione TCP fra A e B in una sessione fra C e B **senza che B se ne accorga**.

1. **Fase 1**: MitM **passivo** con ARP poisoning, per imparare porte e numeri di sequenza.
2. **Fase 2** (rubare la sessione): A riceve un **reset** (TCP DoS su A, **solo A**); C continua l'ARP poisoning su B; C prosegue la sessione **con i numeri di sequenza di A**; B non si accorge del cambio di soggetto.

![04-04 tcp session hijacking](img/04-04%20tcp%20session%20hijacking.svg)

### 5.3 MitM attivo su TCP (slide 21)

1. **Modificare singoli byte** (senza inserire o cancellare): nessun problema con i numeri di sequenza.
2. **Inserire byte**: B manda ACK per numeri di sequenza che la sorgente non ha inviato. Il MitM **scarta quegli ACK** e **trasla** i numeri di sequenza dei pacchetti successivi (tecnica già usata dal **NAT per FTP**).
3. **Risincronizzazione**: obiettivo è terminare l'ARP poisoning mantenendo attiva la sessione AB (altrimenti lo scarto resta e la sessione si rompe).
   1. **modo 1**: perdere alcuni caratteri della sorgente (il MitM li scarta e li conferma lui). Dipende dal protocollo: con Telnet l'utente non vede l'eco di alcuni tasti, problema temporaneo; con un file trasferito i dati resterebbero corrotti;
   2. **modo 2**: inviare un **TCP SYN**. Dipende dall'implementazione, oggi non più possibile: è considerata una vulnerabilità.

---

## 6. DNS (slide 22-33)

### 6.1 DNS spoofing (slide 22-23)

Il **DNS non è autenticato**. Spoofing = **rispondere prima del server**: il protocollo è molto lento ed è facile intercettare le richieste (ARP poisoning), quindi funziona **solo in rete locale**. È una delle minacce più pericolose per il web.

Se non ci si può fidare del DNS, è molto importante **autenticare il server web** (TLS/HTTPS) oppure **autenticare il DNS** (DNSSEC).

Risoluzione (slide 23): il **resolver** chiede al name server; un name server **ricorsivo** scende l'albero (root, `edu`, `berkeley.edu`, `ee.berkeley.edu`) e mette la risposta in **cache**.

### 6.2 DNS cache poisoning e pharming (slide 24-27)

**Cache poisoning**: modificare la cache di un name server **da un punto qualsiasi di Internet**; le richieste successive ricevono l'IP deciso dall'attaccante, per tutti i client di quel server e finché la voce non scade. Normalmente richiede che il name server serva **richieste ricorsive**.

**Pharming**: alcuni name server "creduloni" mettevano in cache i record della sezione **additional records** qualunque fosse il contenuto, anche non legato alla domanda (gli additional dovrebbero riguardare solo nomi citati nelle altre sezioni). Attacco:

1. Cindy, come resolver, chiede al name server vittima un nome del **proprio** dominio (`x.cindy.com`);
2. il name server vittima arriva a chiedere al name server di Cindy;
3. questo risponde correttamente e aggiunge negli additional `www.banca.it = IP di Cindy`;
4. il server credulone lo mette in cache.

Oggi tutti i name server fanno **verifiche di consistenza** sugli additional records. Un record sul dominio di Cindy stesso (`ns.cindy.com`) resta accettato, ed è innocuo.

### 6.3 Vulnerabilità di Kaminsky (slide 28-33)

L'attaccante **impersona il name server** interrogato (es. `ee.berkeley.edu`) e deve rispondere **prima del server originale**. Il name server vittima accetta la risposta quando sono corretti: **IP sorgente**, **ID della richiesta**, **resource record**, **porte** sorgente e destinazione. L'attaccante deve indovinare tutto, ma può mandare molte risposte; la probabilità di successo si calcola (variante del **birthday attack**, vedi crittografia). Dan Kaminsky, febbraio-luglio 2008, annuncio CERT.

![04-05 kaminsky](img/04-05%20kaminsky.svg)

1. **IP sorgente**: è quello del **server interrogato** (pubblico), messo con lo **spoofing**. Facile. Non è l'IP del name server vittima, né quello di Cindy: l'IP di Cindy compare solo nel contenuto della risposta.
2. **Resource record**: la richiesta la **sollecita l'attaccante**, che chiede lui stesso il nome al name server vittima. Facile (sa cosa e quando).
3. **ID**: se predicibile (generazione di numeri casuali, vedi crittografia) è facile; comunque lo spazio è solo **16 bit**, quindi brute force.
4. **Porta sorgente della richiesta** (la porta di destinazione della risposta): nelle implementazioni vulnerabili è **fissa**.

**Contromisura standard**: usare la **porta sorgente come estensione dell'ID**, scelta random, rendendo l'attacco circa **65.000 volte più difficile** (da $2^{16}$ a circa $2^{32}$ combinazioni).

Impatto (slide 33): a ottobre 2008 prodotti vulnerabili 39%, non vulnerabili 11%, stato ignoto 50%. Oggi la maggior parte dei name server è sicura, ma non sempre si possono usare porte random (efficienza del name server, limiti del sistema operativo).

---

## 7. DNSSEC (slide 34-37)

**Cosa fa** (slide 34):

1. aggiunge **autenticità e integrità** ai dati DNS, **non confidenzialità**;
2. firma gli **RRset**: insiemi di record con **stesso nome e stesso tipo**;
3. le chiavi pubbliche sono associate alla **zona** e pubblicate come record **DNSKEY**;
4. la verifica segue una **chain of trust** a partire dalla **root**;
5. autentica anche la **non esistenza** di un nome.

![04-06 dnssec](img/04-06%20dnssec.svg)

**Adozione** (slide 35): tecnologia matura; root firmata; circa il **94% dei TLD** firmato; adozione fra i domini finali molto più bassa, nella zona `.com` circa il **5%**; circa il **40% degli utenti** usa resolver con validazione completa; varia molto fra paesi e operatori.

**Criterio**: DNSSEC serve quando un dato DNS **guida direttamente una decisione di sicurezza**; non serve quando l'autenticazione avviene già altrove.

1. **Non usato** (slide 36): applicazioni con autenticazione forte indipendente (web **HTTPS**: TLS autentica il server rispetto al nome); ambienti chiusi e controllati (rete interna, resolver fidato, canale DNS autenticato); servizi in cui un errore DNS ha impatto limitato; beneficio basso rispetto al costo operativo.
2. **Non protegge da**: compromissione del **registrar** o della **signing key**; compromissione del server finale; **DDoS**; perdita di confidenzialità delle query.
3. **Utile** (slide 37): **DANE/TLSA** (info su certificati o chiavi TLS nel DNS, molto usato per SMTP); **SSHFP** (fingerprint SSH nel DNS, evita il trust-on-first-use; senza DNSSEC il record sarebbe falsificabile e inutile); **IPSECKEY**; infrastrutture critiche (governo, finanza, identità); service discovery con **MX** o **SRV**; **defense in depth**.

---

## 8. DDoS (slide 38-39)

![04-07 ddos](img/04-07%20ddos.svg)

**SYN flood** (slide 38): obiettivo saturare le **risorse** del server costringendolo ad allocare moltissime connessioni TCP. IP sorgente **spoofed casuali**: la sorgente non ha bisogno di ricevere il SYN+ACK. Alla ricezione del SYN il server alloca i buffer, risponde SYN+ACK, attende l'ACK e **mantiene lo spazio fino al timeout**. Difficile da evitare; si contiene con un uso accorto delle risorse all'arrivo di un SYN.

**DNS amplification** (slide 39): obiettivo saturare la **banda** della vittima (un server qualsiasi). L'attaccante manda query DNS con **IP sorgente della vittima**; i name server rispondono alla vittima. Le query sono fatte per avere risposte **grandi**: max 512 byte nel DNS classico, max 4096 con **EDNS** (RFC 6891, usato per esempio da DNSSEC). Amplificazione circa **×66** (60 B → 4 KB).

---

## 9. Route hijacking e BGP (slide 40-48)

### 9.1 Route hijacking (slide 40-41)

Un router X controllato dall'attaccante **annuncia una rotta r che non dovrebbe annunciare**. Effetto: "succhia" verso X i pacchetti destinati a r, a meno che non ci siano annunci di r **più vicini** (es. il proprietario legittimo). La rete si partiziona in **bacini di attrazione**. È legittimo per le configurazioni **anycast**.

1. **Intra-dominio** (OSPF, RIP): problema di sicurezza dell'ISP, risolvibile dal suo SOC/CSIRT; strumento usato dagli ISP contro i DDoS (**blackholing**).
2. **Inter-dominio** (BGP): nessuna vera autorità centrale; spesso errori di configurazione; usato legittimamente per anycast (es. root name server); osservato con indirizzi non assegnati o rotte molto generiche usate per spam e poi ritirate; base del "biggest security hole".

**Contrasto tattico** (slide 42), temporaneo: per la regola del **best match** vince la rotta più specifica. Se l'attaccante annuncia `193.200.100.0/23` dell'ISP X, X annuncia `193.200.100.0/24` e `193.200.101.0/24`, che si propagano indipendentemente e riportano il traffico ai clienti di X.

### 9.2 The Internet "biggest security hole" (slide 43-48)

Obiettivo: **MitM inter-dominio**. Dimostrato da Tony Kapela e Alex Pilosov (agosto 2008), osservato in the wild (2013, Bielorussia e Islanda).

**Perché l'hijacking standard non basta** (slide 44-45): C riceve il traffico per B, ma non può inoltrarlo a B, perché i pacchetti **tornerebbero all'attaccante** (i vicini credono che B stia dietro C). Un router molto vicino a B non viene comunque dirottato: ci sono due bacini.

**L'idea** (slide 46): proteggere i router sul percorso da C alla vittima, così seguono il routing senza hijacking. Si usa la **loop avoidance** di BGP: un AS che trova il proprio numero nell'**AS-path** di un annuncio lo scarta. Gli AS da proteggere si inseriscono nell'AS-path dell'annuncio falso, che l'attaccante scrive nella configurazione del proprio router (BGP non verifica l'AS-path).

**Procedura** (slide 48):

1. **traceroute** verso la vittima;
2. trovare gli **AS** dagli IP del traceroute (`mtr -z <ipdest>`);
3. **hijacking** inserendo nell'AS-path tutti gli AS del punto 2: per la loop avoidance non ricevono o ignorano l'annuncio;
4. **rotta statica** verso il primo hop in direzione della vittima.

Tutto il bacino di attrazione manda il traffico all'attaccante, che lo inoltra alla vittima.

![04-08 biggest security hole](img/04-08%20biggest%20security%20hole.svg)

> [!WARNING]
> **Errore da non rifare**
>
> Gli AS del corridoio scartano l'**annuncio**, non il pacchetto: mantengono le tabelle vere e inoltrano normalmente il traffico che C manda loro. Se C dimentica un AS del percorso, quell'AS accetta l'annuncio e rimanda i pacchetti a C: ciclo.

---

## 10. Ripasso a freddo

1. Vulnerabilità di implementazione e di protocollo: differenza e criterio per distinguerle. Perché i protocolli spesso non includono la sicurezza?
2. Le due condizioni perché un protocollo in chiaro sia una minaccia, i due modi di essere "presenti" e le tre zone critiche.
3. MAC flood: cosa si satura, perché lo switch inonda (mittente o destinatario?) e i due segnali che lo tradiscono.
4. Spoofing e poisoning: differenza.
5. ARP poisoning: perché funzionano le reply gratuite, cosa manda Cindy ad Alice e a Bob, come si vede, perché le entry statiche non si usano.
6. Neighbor Discovery: corrispondenze con ARP, perché ha gli stessi problemi, come si chiama la versione sicura.
7. MitM passivo e attivo; perché l'attivo è facile su UDP e difficile su TCP; perché l'ARP poisoning è attivo ai livelli 1-2 e passivo al 4.
8. DoS su tutta la LAN e su una singola macchina: come si fanno.
9. IP spoofing: chi riceve la risposta, e cosa serve per riceverla in LAN e su Internet?
10. TCP reset: cosa contiene il pacchetto, perché funziona da Internet, perché su BGP è grave, qual è la contromisura?
11. TCP session hijacking: le due fasi e a chi va il reset.
12. MitM attivo su TCP: cosa succede se si inseriscono byte, come si gestisce, e i due modi di risincronizzare.
13. DNS spoofing in LAN: perché la lentezza del server aiuta l'attaccante? Cosa conviene autenticare se non ci si fida del DNS?
14. Cache poisoning e pharming: perché avvelenare il name server conviene, e i quattro passi del pharming.
15. Kaminsky: i quattro campi, chi è facile e perché (quale IP si falsifica?), qual era l'ostacolo vero, qual è la contromisura e di quanto aiuta.
16. DNSSEC: cosa garantisce e cosa no, cosa firma, dove stanno le chiavi, come ci si fida della chiave di una zona, il criterio per decidere se serve.
17. SYN flood e DNS amplification: obiettivo di ciascuno, perché IP spoofed, fattore di amplificazione.
18. Route hijacking: bacini di attrazione, usi legittimi, contrasto con le rotte più specifiche.
19. Biggest security hole: perché l'hijacking standard non basta e i quattro passi della procedura.
