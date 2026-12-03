> Slides: 035_vulnerabiliySoftware_bufferOverflow.pdf (slide 1-58)

# 03 - Buffer overflow

Il blocco precedente ([02 - Vulnerabilità del software - introduzione](02%20-%20Vulnerabilit%C3%A0%20del%20software%20-%20introduzione.md)) ha detto *cos'è* una vulnerabilità: un programma che non verifica un input malformato. Questo blocco prende **il** caso classico, il buffer overflow, e lo segue fino in fondo: dal bug di una riga all'esecuzione di codice arbitrario sulla macchina della vittima, passando per come si costruisce l'attacco, come si rileva e come lo si contrasta.

Il filo è questo:

1. cos'è un buffer overflow e perché riguarda soprattutto C/C++;
2. come è fatta la memoria di un processo e lo **stack frame**, perché lì sta il bersaglio;
3. l'attacco **stack based**: sovrascrivere il **return pointer** per dirottare l'esecuzione;
4. i problemi pratici di chi costruisce l'input (indirizzi sconosciuti, byte proibiti);
5. l'exploit completo, la **detection** e come nascondere l'attacco;
6. le **contromisure** (NX, ASLR, canaries) e chi le mette in atto;
7. le vulnerabilità con gli **interi** e gli attacchi che aggirano le contromisure: **heap based** e **ROP**.

> [!IMPORTANT]
> **Le tre idee da portare all'esame**
>
> 1. L'attacco base **sovrascrive il return pointer** con l'overflow di un buffer sullo stack, per far saltare la CPU sul codice dell'attaccante quando la funzione ritorna.
> 2. L'attaccante non vede la memoria: non conosce l'indirizzo assoluto del buffer. Da qui i **NOP** (margine sull'entry point) e tutti i workaround sui byte proibiti.
> 3. Le contromisure moderne (NX, ASLR, canaries) rompono l'attacco base; **ROP** aggira NX e ASLR ma non i canaries.

Collegamenti: [Cybersecurity - Indice](../README.md) · nota prima: [02 - Vulnerabilità del software - introduzione](02%20-%20Vulnerabilit%C3%A0%20del%20software%20-%20introduzione.md)

> [!TIP]
> **Laboratorio interattivo**
>
> [Buffer overflow su hexbench](https://dnlsdn.github.io/cybersecurity/labs/buffer-overflow/?lang=it): 8 livelli, cioè il frame, l'overflow, lo zero finale, lo spazio, il dirottamento, i NOP e le contromisure, più un banco libero. In ognuno prima si prevede, poi si esegue passo per passo, poi si scrive come all'esame.

---

## 1. Cos'è un buffer overflow (slide 2-6)

Un **buffer overflow** (o *buffer overrun*) è il momento, durante l'esecuzione, in cui in un buffer vengono scritti **più dati di quanti ne possa contenere**. La zona di memoria **subito dopo** il buffer viene modificata, creando uno stato potenzialmente inconsistente. Se l'errore non viene rilevato:

1. il processo va in **crash**, oppure
2. ha un **comportamento anomalo**.

### 1.1 Perché riguarda C/C++ e non Python

È un problema solo dove **non è previsto un error handling**. Molte tecnologie fanno le verifiche in automatico: tutti gli interpreti, Java, Python. In **C/C++/assembly** il default è **non controllare**: non sono progettati per farlo, privilegiano l'efficienza.

> [!WARNING]
> **Python è sicuro, ma è scritto in C**
>
> L'interprete Python controlla i buffer, ma l'interprete *stesso* è software scritto in C. Un bug dell'interprete può quindi essere un buffer overflow. La sicurezza "automatica" vale per il codice che gira **dentro** l'interprete, non per l'interprete.

### 1.2 Perché è così rilevante

1. Gran parte del **software di base** è in C: kernel, comandi del SO, ambienti grafici, moltissime librerie, firmware IoT. Spesso contiene i meccanismi che applicano le politiche di sicurezza, e riceve input non fidato.
2. Molto **software applicativo** è in C/C++: office, viewer (Acrobat), browser, mailer, interpreti, DBMS, server (web, mail, DNS, FTP), p2p. Gran parte riceve input non fidato: file scaricati, allegati, richieste di rete che i server stanno lì apposta ad aspettare.

### 1.3 Come si scopre la vulnerabilità

Molto semplice (slide 6): si mette una **stringa molto lunga** nel campo da verificare. Se il programma va in **crash**, è vulnerabile. Più raramente non crasha ma mostra un comportamento anomalo evidente. Non serve conoscere il limite esatto: si esagera.

### 1.4 Il programma vulnerabile dell'esempio (slide 9)

È l'esempio di tutto il blocco (linguaggio C):

```c
int main(int argc, char** argv) {
  f();
}
void f() {
  char buffer[16];
  int i;
  printf("input> ");
  fflush(stdout);          /* svuota il buffer di output */
  scanf("%s", buffer);     /* legge una parola in buffer */
  i = 0;
  while (buffer[i] != 0) {
    fputc(buffer[i] + 1, stdout);   /* stampa ogni carattere "+1" */
    i++;
  }
  printf("\n");
}
```

Con `CIAO` stampa `DJBP` (ogni lettera +1). Il bug è `scanf("%s", buffer)`: `%s` legge finché non trova uno spazio o un a capo, **senza limite**. A `scanf` arriva solo l'indirizzo di inizio del buffer, non la sua lunghezza (16): non ha modo di accorgersi dello sforamento.

---

## 2. Memoria di un processo e stack frame (slide 10-14)

### 2.1 Le tre zone di memoria

Ogni SO ha le sue particolarità, ma tutti hanno almeno tre zone, con i loro permessi (r lettura, w scrittura, x esecuzione):

| zona | permessi | contenuto |
|---|---|---|
| programma | r-x | codice macchina: si legge ed esegue, non si modifica |
| dati | rwx | variabili globali e memoria da `malloc` |
| stack | rwx | chiamate a funzione in corso, con le loro variabili locali |

Lo **stack è anche eseguibile (x)**: è questa la x che l'attacco base sfrutta e che la contromisura NX toglierà.

![03-01 spazio di indirizzamento](img/03-01%20spazio%20di%20indirizzamento.svg)

Lo stack sta in cima agli indirizzi e **cresce verso il basso** (verso indirizzi più piccoli). Dettaglio che tornerà continuamente.

### 2.2 Lo stack frame (slide 12-14)

Uno **stack frame** è un blocco di dati sullo stack legato a **una** esecuzione di una funzione: la chiamata lo crea, il ritorno lo cancella. Contiene:

1. i **parametri attuali** (gli argomenti);
2. l'**indirizzo di ritorno** (**return pointer, RP**): dove il chiamante riparte quando la funzione finisce;
3. le **variabili locali** (possono essere buffer, come `buffer[16]`).

L'ordine nel frame **non si impara a memoria**: segue i tempi della chiamata, ed è lo stesso in tutti i linguaggi imperativi.

1. prima il **chiamante** prepara gli argomenti;
2. poi l'istruzione di chiamata salva l'**RP** (per sapere dove tornare);
3. infine la funzione si riserva le **variabili locali**.

Siccome lo stack cresce verso il basso, dall'alto in basso si ha: argomenti, RP, variabili locali. Fa eccezione l'ordine **fra le variabili locali**, scelto dal compilatore.

![03-02 stack frame normale](img/03-02%20stack%20frame%20normale.svg)

Dentro un buffer, `buffer[0]` sta all'indirizzo più basso e `buffer[15]` al più alto: `scanf` riempie **verso l'alto**. Quindi lo stack cresce in giù ma il buffer si scrive in su: le due direzioni sono opposte, ed è per questo che l'overflow va a colpire l'RP e i frame più vecchi.

---

## 3. L'attacco stack based (slide 15-18)

L'attaccante cerca un processo che non controlla l'overflow di un suo buffer. Può essere (slide 8):

1. già in attesa di input dalla rete (web server);
2. lanciabile dall'attaccante, se è già utente del sistema. Esempio: `passwd`, che un utente qualsiasi può lanciare ma che gira con privilegi di **root**.

L'attacco prevede due cose (slide 15), fatte con **un'unica stringa di input**:

1. **iniezione** di codice macchina arbitrario (**payload** o **shellcode**) in memoria, nel buffer o nelle zone vicine raggiunte dall'overflow;
2. **redirezione** dell'esecuzione: si cambia l'RP nel frame (che sta vicino al buffer).

Il payload **non parte subito**: parte nell'istante in cui la funzione **ritorna**. Solo allora la CPU legge l'RP falso e ci salta.

![03-03 stack smashing](img/03-03%20stack%20smashing.svg)

Due cose da notare nella figura:

1. `scanf` scrive verso l'alto, quindi sovrascrive l'RP di `f` e prosegue nei frame più vecchi (var. di `main`, arg. di `f`), dove mette il payload.
2. il frame di `scanf` sta **sotto** il buffer: l'overflow non lo tocca, `scanf` finisce bene, `f` continua e poi ritorna sull'RP falso.

> [!NOTE]
> **payload vs stringa di input**
>
> Il **payload** è solo il codice macchina che l'attaccante vuole eseguire. La **stringa di input** è più grande: contiene riempimento, RP falso, dati e NOP, oltre al payload (vedi sezione 5).

---

## 4. I problemi pratici di chi costruisce l'input (slide 19-29)

L'attaccante **non vede** la memoria del processo. Ha due incognite e una serie di trappole.

### 4.1 Dove sta l'RP (slide 19)

Non si sa esattamente a che distanza dall'inizio del buffer sta l'RP (il compilatore può mettere variabili o spazio in mezzo). Si **ripete più volte** nell'input il valore dell'RP falso, sperando che una copia cada esatta. Aiuta l'**allineamento**: a 16/32/64 bit le parole da 2/4/8 byte stanno a indirizzi multipli di 2/4/8, e buffer e puntatori sono quasi sempre allineati, così le copie combaciano invece di finire disallineate.

### 4.2 Che valore mettere nell'RP: il trucco dei NOP (slide 20-23)

Si vorrebbe l'indirizzo dell'**entry point** del payload. Ma l'attaccante conosce solo la distanza **relativa** del payload dall'inizio del buffer; nell'RP serve un indirizzo **assoluto**, e l'indirizzo del buffer **non è noto** (varia con configurazione, input, ambiente).

Soluzione:

1. **prove automatizzate** con tanti valori: una ricerca dell'entry point. Ogni tentativo sbagliato fa crashare il processo.
2. una fila di istruzioni **NOP** ("no operation", non fanno niente e passano alla successiva) all'inizio del payload: se si salta su un NOP qualsiasi, la CPU "scivola" fino al payload. Non c'è più un solo indirizzo giusto ma un **intervallo**.

![03-04 trucco dei NOP](img/03-04%20trucco%20dei%20NOP.svg)

Con $n$ NOP, $p$ prove senza NOP e $p'$ prove con NOP vale $p' = p/(n+1)$. L'ipotesi nascosta: il layout di memoria è **sempre lo stesso** tra i tentativi (è ciò che ASLR vuole distruggere). Attenzione (slide 23): **troppi NOP** possono sforare la zona valida dello stack e far crashare la stessa `scanf` durante la scrittura.

### 4.3 I salti nel codice: codice rilocabile (slide 24)

Il payload contiene cicli e condizioni, cioè **salti**. Ma a quale indirizzo saltare, se non si sa dove verrà caricato? In un programma normale ci pensano **linker e loader**, che riempiono i salti con gli indirizzi assoluti giusti al momento del caricamento. Il payload non ha nessuno che fa questo lavoro.

Soluzione: **codice rilocabile**, che non usa indirizzi assoluti ma **scostamenti relativi** rispetto alla posizione attuale ("vai a +12 byte da qui"): lo scostamento non cambia dovunque finisca il codice. Problema ulteriore su **Intel x86 (32/64 bit)**: il program counter (`%eip`) **non è leggibile direttamente**. Lo si "ruba" dallo stack con il trucco **call/pop**:

1. `call self` verso l'istruzione successiva: la `call` salva sullo stack l'indirizzo di ritorno, cioè il valore corrente del PC;
2. `pop %ebp` copia quel valore in un registro normale;
3. `%ebp` diventa la **base** per gli indirizzamenti relativi (base + scostamento noto).

### 4.4 Byte proibiti nell'input (slide 26-28)

Il payload è codice macchina (byte qualsiasi), ma l'input viene letto da funzioni che si fermano su certi byte. Quei byte **non devono comparire** nel payload.

1. `scanf("%s")` si ferma su spazio `0x20`, tab `0x09`/`0x0b`, newline `0x0a`, ecc. (i whitespace).
2. `strcpy` si ferma sullo zero terminatore `0x00` (se l'input viene copiato prima di arrivare al punto vulnerabile).

Si aggirano scrivendo **codice equivalente** che non contiene il byte proibito; il valore giusto si forma a runtime in un registro. Esempio (slide 27): `execve` ha codice `0x0b`, ma `mov $0x0b,%eax` (`b8 0b 00 00 00`) contiene `0x0b`. Si sostituisce:

```
b8 6f 00 00 00    mov $0x6f, %eax
83 e8 64          sub $0x64, %eax   # 0x6f - 0x64 = 0x0b
```

### 4.5 La funzione deve terminare (slide 29)

L'RP viene letto **solo quando la funzione ritorna**. Quindi:

1. se tra buffer e RP **non ci sono variabili**, situazione ottimale: l'overflow non tocca niente, `f` termina.
2. se ci sono **altre variabili** in mezzo, l'overflow le sovrascrive: bisogna scrivere valori che **facciano comunque terminare** la funzione senza crash.

---

## 5. Exploit completo, test, detection (slide 30-41)

### 5.1 La struttura della stringa di input (slide 31)

Dal buffer verso gli indirizzi alti:

1. **riempimento del buffer**: `'A'` per la lunghezza del buffer;
2. **fake return pointer**: entry point del payload, ripetuto N volte (attenzione alle variabili in mezzo);
3. **dati del payload**: es. la stringa `/bin/sh`;
4. **sequenza di NOP**: più sono, più è facile l'entry point;
5. **il payload**.

![03-05 struttura input exploit](img/03-05%20struttura%20input%20exploit.svg)

### 5.2 Il payload d'esempio (slide 32-35)

Vuole eseguire `/bin/nc -l -p 7000 -c "/bin/sh -i"`: apre con netcat una shell interattiva sulla porta 7000, con i privilegi del processo attaccato. Usa la system call **`execve`**, che sostituisce il processo corrente con un altro eseguibile (stesso PID, il processo originale **scompare**). In assembly x86 a 32 bit `execve` vuole: `%ebx` pathname, `%ecx` array di argomenti (terminato da zero), `%edx` environment, `%eax` = `0x0b`, poi `int 0x80`.

Dettagli ricorrenti nel codice (slide 34-35), tutti per **non scrivere byte whitespace**:

1. `"!-i"` col `!` al posto dello spazio, poi `decb` lo trasforma in spazio (`0x21 - 1 = 0x20`);
2. `movl $111; subl $100` per mettere `0x0b` in `%eax` senza scrivere quel byte;
3. il trucco call/pop per gli indirizzi relativi (sezione 4.3).

Creazione del file (slide 36): `as` assembla, `objdump -s --section=.data` fa il dump esadecimale, uno script (Perl/Python) costruisce il file con i byte dell'input.

> [!TIP]
> **All'esame non serve riscrivere l'assembly**
>
> Serve **riconoscere a cosa serve ogni pezzo**: dov'è il riempimento, dov'è il fake RP, dove sono i workaround sui byte proibiti, dov'è la system call.

### 5.3 Test (slide 37-38)

- In locale: `target < exploit`; verifica con `netstat -l -a --inet -n` (deve comparire la porta 7000), poi `nc localhost 7000` dà la shell.
- In rete: server con `nc -l -p 5000 -c ./target`; client con `cat exploit | nc indirizzoserver 5000`.

### 5.4 Detection (slide 39)

L'attacco base è **invasivo ma silenzioso**: non cambia file su disco, non lascia tracce nei log, e l'amministratore può scambiarlo per un bug del server. Ma il processo è stato **sostituito** dalla shell, e questo lascia tracce.

![03-06 detection](img/03-06%20detection.svg)

L'unico monitoraggio davvero efficace è a livello di **system call** (es. `acct`, che logga l'esecuzione di una shell): è l'unico che vede l'anomalia alla radice.

### 5.5 Nascondere e mascherare (slide 40-41)

- **Nascondere** (lasciare intatto il server): modificare lo stack il minimo, usare `fork()` per duplicare il processo (la stessa syscall che i server usano per servire più richieste); uno dei cloni fa `execve`, l'altro continua a fare il server. Costo: payload più grande.
- **Mascherare**: usare UDP invece di TCP. Anche un server UDP si vede con `netstat`, ma essendo non connesso si può mascherare l'indirizzo dell'altro capo; quell'indirizzo resta però rilevabile da uno **sniffer** quando arrivano i pacchetti.

---

## 6. Le contromisure (slide 42-46)

Si organizzano per **chi** le mette in atto.

**Programmatore (slide 42):** evitare i buffer overflow nel codice (difficile); **canaries** (vedi sotto).

**Amministratore (slide 43):**

1. per vulnerabilità **non note** (proattive): far girare i processi esposti con **utenze non privilegiate** (confinamento), IDS, application level firewall / proxy applicativi che verificano i protocolli;
2. per vulnerabilità **note**: patching, wrapping, confinamento.

**Progettista di sistema (slide 44-46):** le tre contromisure tecniche, da sapere come terzetto, con cosa fanno e cosa **non** coprono.

![03-07 contromisure](img/03-07%20contromisure.svg)

- **NX**: stack non eseguibile (bit NX/PAE; Windows: DEP). Non copre il codice già presente in `.text` → apre la strada a ROP.
- **ASLR**: posizione dello stack casuale a ogni `exec`, così salta l'ipotesi del layout fisso dei NOP. Non copre il **process pooling** (Apache): la posizione è casuale alla `exec` ma **ereditata da `fork`**, e i cloni del pool hanno tutti lo stesso stack.
- **canaries**: valore di controllo sullo stack, verificato prima di ogni `return`; se alterato il programma **termina**. `gcc` di default. Restano validi anche contro ROP, perché ROP sporca comunque lo stack.

---

## 7. Interi, heap e ROP (slide 47-57)

### 7.1 Buffer overflow con gli interi (slide 47-48, 52)

Non nasce da un buffer senza limiti ma da un **errore sui numeri interi**. Alcuni formati mettono **davanti** alla stringa la sua lunghezza `len`. Il controllo `if (len < BUFLEN)` sembra sicuro, ma dipende da come è dichiarato `len`:

1. errato: `int len;` / `short len;` → **con segno**, può essere negativo;
2. corretto: `unsigned int len;` → mai negativo.

Il problema è il **segno**, non il tipo. Con `short` (16 bit) è facile vederlo: con segno va da −32768 a +32767, senza segno da 0 a 65535, e il valore `65535` interpretato con segno vale **−1**.

![03-08 interi con segno](img/03-08%20interi%20con%20segno.svg)

L'attaccante manda `65535`: come `short` con segno vale −1, quindi `len < BUFLEN` è **vero** e il controllo passa; ma `read()` interpreta `len` come **unsigned** (65535) e legge 65535 byte, molto più di BUFLEN. Overflow. Fix: dichiarare `len` **unsigned**.

Variante aritmetica (slide 52): si alloca il buffer con `malloc(len+1)` (il `+1` per lo zero finale). Se `len` è `unsigned short` = 65535, allora `len+1` **va in overflow** e diventa `0`: `malloc(0)` alloca **zero byte**, e scrivendoci dentro si sfora subito. Stesso spirito della slide 48, ma qui l'errore è sull'**aritmetica**, non sul segno.

> [!IMPORTANT]
> **Regola mentale**
>
> Ogni volta che un numero controlla **quanti byte** si leggono o si allocano, chiediti se quel numero può diventare **negativo** (errore di segno) o andare in **overflow** (errore aritmetico).

### 7.2 Heap based (slide 50-51)

Il buffer può stare sullo **heap** (`malloc`), dove non c'è un RP da sovrascrivere. Ma insieme alle strutture dati spesso ci sono **puntatori a funzione**, che giocano un ruolo simile all'RP: contengono l'indirizzo di codice che verrà chiamato. L'overflow sullo heap li sovrascrive, e alla prossima chiamata la CPU salta al codice dell'attaccante. **OOP e C++** usano moltissimo puntatori a codice (metodi virtuali), quindi offrono molti bersagli.

### 7.3 Return Oriented Programming (slide 49, 53-57)

I sistemi moderni hanno ASLR, canaries e NX, quindi l'attacco base sullo stack spesso non funziona. ROP aggira **NX**.

L'idea: NX impedisce di eseguire codice **iniettato** (sullo stack), ma non il codice **già presente** nelle librerie condivise (zona eseguibile). L'attaccante non inietta codice: riempie lo stack di **tanti fake RP**, ognuno verso un **pezzetto** di codice di libreria che finisce con `return`. La semantica normale di `return` preleva dallo stack il **prossimo** fake RP e ci salta, concatenando i pezzetti.

![03-09 rop catena](img/03-09%20rop%20catena.svg)

ROP contro le tre contromisure:

1. **NX**: aggirato (il codice sta nelle librerie, non sullo stack);
2. **ASLR**: inutile (niente NOP/indirizzo da indovinare allo stesso modo);
3. **canaries**: ancora validi, perché lo stack resta inconsistente.

Concatenando abbastanza pezzetti si ottiene un linguaggio **Turing-completo**.

### 7.4 Strumenti (slide 57-58)

**Metasploit**: ambiente di sviluppo di malware, con linguaggio di scripting per costruire exploit basati su buffer overflow. Altri: **gdb+GEF**, **pwntools**, **Radare2**, **Ghidra**, **IDA Pro**.

---

## 8. Ripasso a freddo

1. Perché un buffer overflow è un problema in C/C++ e non in Python, pur essendo Python scritto in C?
2. In che ordine stanno argomenti, RP e variabili locali in uno stack frame, e perché proprio così?
3. Lo stack cresce verso il basso ma il buffer si scrive verso l'alto: che conseguenza ha per l'attacco?
4. Cosa sovrascrive l'attaccante e in quale preciso istante parte il payload?
5. Perché non basta sapere che il payload sta "40 byte dopo il buffer" per riempire l'RP? Cosa manca?
6. A cosa servono i NOP e quanto fanno risparmiare ($p' = p/(n+1)$)? Su quale ipotesi si regge il conto?
7. Perché `0x20` e `0x0b` non possono comparire nell'input letto da `scanf`, e come li si aggira?
8. Perché la funzione vulnerabile deve **terminare** perché l'attacco riesca?
9. Elenca i cinque pezzi della stringa di input; dove punta il fake RP?
10. Detection: cosa non vede un IDS su filesystem, cosa si vede con `netstat`, qual è l'unico monitoraggio efficace e perché?
11. A cosa serve `fork()` nella versione nascosta dell'attacco?
12. Le tre contromisure del progettista: cosa fa ciascuna e cosa non copre. Perché ASLR fallisce con Apache?
13. `short len` con segno e input `65535`: perché il controllo `len < BUFLEN` passa e poi `read` legge troppo? Qual è il fix?
14. `malloc(len+1)` con `len` unsigned short = 65535: quanti byte alloca e perché? Che differenza con il caso del segno?
15. Come fa ROP a eseguire codice senza iniettarne? Quale contromisura aggira, quale rende inutile, quale lo ferma?
