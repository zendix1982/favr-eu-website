import { SITE } from './resend.js';
import { sign } from './token.js';

// Email copy for the waitlist flows, in all 8 site languages.
// Placeholders: {city}, {partners}, {riders}.
// Keep claims in line with the website: no income guarantees, licences are checked per country.

const C = {
  nl: {
    hello: 'Hoi,',
    confirmBtn: 'Bevestig mijn aanmelding',
    confirmNote: 'Heb je je niet aangemeld? Dan kun je deze e-mail negeren.',
    footer: 'Je ontvangt deze e-mail omdat je je hebt aangemeld voor de FAVR Europe-wachtlijst.',
    unsubscribe: 'Uitschrijven',
    welcome: {
      rider: { subject: 'Bevestig je plek op de FAVR-wachtlijst', body: ['Bedankt voor je aanmelding voor {city}. Bevestig je e-mailadres, dan houden we je op de hoogte van de lancering van FAVR in jouw stad.', 'Bij FAVR bepaalt de chauffeur zelf de prijs en betaal jij €1 per rit. Geen automatische piektarieven.'] },
      partner: { subject: 'Bevestig je aanmelding als FAVR-partner', body: ['Bedankt voor je interesse om in {city} met FAVR te rijden. Bevestig je e-mailadres, dan sturen we je stap voor stap wat je nodig hebt om te starten.', 'Bij FAVR bepaal je zelf je ritprijs en houd je 100% daarvan. Nieuwe partners krijgen 30 dagen gratis, daarna €100 per maand.'] },
    },
    req: { subject: 'Wat heb je nodig om met FAVR te starten?', body: ['Zo ben je klaar zodra FAVR in {city} live gaat. De precieze regels verschillen per land en stad; vóór activering controleren we je vergunningen en identiteit.'], list: ['Geldig rijbewijs en identiteitsbewijs', 'De vergunning(en) voor personenvervoer die in jouw land en stad gelden', 'Een verzekering die beroepsmatig vervoer dekt', 'Een bedrijfsregistratie, als dat in jouw land verplicht is'], outro: 'Tip: regel wat nog ontbreekt nu al, want aanvragen kost vaak een paar weken.' },
    earn: { subject: 'Zo werkt verdienen bij FAVR', body: ['Bij FAVR bepaal jij de ritprijs en houd je daar 100% van. De klant betaalt €1 transactiekosten; FAVR neemt geen commissie.', 'Je eerste 30 dagen zijn gratis. Daarna betaal je een vast abonnement van €100 per maand, hoeveel je ook rijdt. Je eigen bedrijfskosten blijven voor jouw rekening.', 'Benieuwd wat dat voor jou betekent? Reken het uit met je eigen cijfers.'], btn: 'Bereken je voordeel', note: 'Geen inkomensgarantie: werkelijke inkomsten verschillen per rit en regio.' },
    status: { subject: 'FAVR in {city}: de laatste stand', counts: 'In {city} staan nu {partners} chauffeurs en {riders} klanten op de wachtlijst.', growing: 'De belangstelling in {city} groeit.', body: 'We lanceren per stad zodra er genoeg chauffeurs én klanten zijn. Je krijgt bericht zodra FAVR in {city} live gaat.', invite: 'Wil je dat FAVR sneller naar {city} komt? Deel de wachtlijst met collega-chauffeurs en vrienden.', btn: 'Deel FAVR' },
    page: { confirmTitle: 'Bevestig je aanmelding', confirmBtn: 'Bevestigen', confirmed: 'Gelukt! Je aanmelding is bevestigd.', unsubTitle: 'Uitschrijven van FAVR-e-mails?', unsubBtn: 'Uitschrijven', unsubscribed: 'Je bent uitgeschreven. Je ontvangt geen e-mails meer van de wachtlijst.', invalid: 'Deze link is ongeldig of verlopen.', back: 'Naar favr-eu.com' },
  },
  en: {
    hello: 'Hi,',
    confirmBtn: 'Confirm my signup',
    confirmNote: "Didn't sign up? You can ignore this email.",
    footer: 'You are receiving this email because you joined the FAVR Europe waitlist.',
    unsubscribe: 'Unsubscribe',
    welcome: {
      rider: { subject: 'Confirm your spot on the FAVR waitlist', body: ['Thanks for signing up for {city}. Confirm your email address and we will keep you posted on the FAVR launch in your city.', 'With FAVR, drivers set their own price and you pay €1 per ride. No automatic surge pricing.'] },
      partner: { subject: 'Confirm your signup as a FAVR partner', body: ['Thanks for your interest in driving with FAVR in {city}. Confirm your email address and we will walk you through what you need to get started.', 'With FAVR you set your own fare and keep 100% of it. New partners get 30 days free, then €100 per month.'] },
    },
    req: { subject: 'What do you need to start with FAVR?', body: ['Be ready as soon as FAVR goes live in {city}. The exact rules differ by country and city; we check your licences and identity before activation.'], list: ['A valid driving licence and ID', 'The passenger transport licence(s) required in your country and city', 'Insurance that covers commercial passenger transport', 'A business registration, if your country requires one'], outro: 'Tip: sort out anything missing now, applications often take a few weeks.' },
    earn: { subject: 'How earning with FAVR works', body: ['With FAVR you set the fare and keep 100% of it. The customer pays a €1 transaction fee; FAVR takes no commission.', 'Your first 30 days are free. After that you pay a fixed €100 per month, however much you drive. Your own business costs remain yours.', 'Curious what that means for you? Work it out with your own numbers.'], btn: 'Calculate your advantage', note: 'No income guarantee: actual earnings vary by ride and region.' },
    status: { subject: 'FAVR in {city}: latest update', counts: 'There are now {partners} drivers and {riders} customers on the waitlist in {city}.', growing: 'Interest in {city} is growing.', body: 'We launch city by city once there are enough drivers and customers. We will let you know as soon as FAVR goes live in {city}.', invite: 'Want FAVR in {city} sooner? Share the waitlist with fellow drivers and friends.', btn: 'Share FAVR' },
    page: { confirmTitle: 'Confirm your signup', confirmBtn: 'Confirm', confirmed: 'Done! Your signup is confirmed.', unsubTitle: 'Unsubscribe from FAVR emails?', unsubBtn: 'Unsubscribe', unsubscribed: 'You are unsubscribed and will no longer receive waitlist emails.', invalid: 'This link is invalid or has expired.', back: 'Go to favr-eu.com' },
  },
  de: {
    hello: 'Hallo,',
    confirmBtn: 'Anmeldung bestätigen',
    confirmNote: 'Du hast dich nicht angemeldet? Dann kannst du diese E-Mail ignorieren.',
    footer: 'Du erhältst diese E-Mail, weil du dich für die Warteliste von FAVR Europe angemeldet hast.',
    unsubscribe: 'Abmelden',
    welcome: {
      rider: { subject: 'Bestätige deinen Platz auf der FAVR-Warteliste', body: ['Danke für deine Anmeldung für {city}. Bestätige deine E-Mail-Adresse, dann halten wir dich über den Start von FAVR in deiner Stadt auf dem Laufenden.', 'Bei FAVR legen Fahrer ihren Preis selbst fest und du zahlst €1 pro Fahrt. Keine automatischen Spitzenpreise.'] },
      partner: { subject: 'Bestätige deine Anmeldung als FAVR-Partner', body: ['Danke für dein Interesse, in {city} mit FAVR zu fahren. Bestätige deine E-Mail-Adresse, dann zeigen wir dir Schritt für Schritt, was du für den Start brauchst.', 'Bei FAVR legst du deinen Fahrpreis selbst fest und behältst 100 % davon. Neue Partner fahren 30 Tage kostenlos, danach €100 pro Monat.'] },
    },
    req: { subject: 'Was brauchst du für den Start mit FAVR?', body: ['So bist du bereit, sobald FAVR in {city} startet. Die genauen Regeln unterscheiden sich je nach Land und Stadt; vor der Aktivierung prüfen wir deine Genehmigungen und deine Identität.'], list: ['Gültiger Führerschein und Ausweis', 'Die Genehmigung(en) zur Personenbeförderung, die in deinem Land und deiner Stadt gelten', 'Eine Versicherung, die gewerbliche Personenbeförderung abdeckt', 'Eine Gewerbeanmeldung, falls in deinem Land erforderlich'], outro: 'Tipp: Kümmere dich jetzt um das, was noch fehlt – Anträge dauern oft einige Wochen.' },
    earn: { subject: 'So verdienst du mit FAVR', body: ['Bei FAVR legst du den Fahrpreis fest und behältst 100 % davon. Der Kunde zahlt €1 Transaktionsgebühr; FAVR nimmt keine Provision.', 'Die ersten 30 Tage sind kostenlos. Danach zahlst du feste €100 pro Monat, egal wie viel du fährst. Deine eigenen Betriebskosten trägst du selbst.', 'Neugierig, was das für dich bedeutet? Rechne es mit deinen eigenen Zahlen aus.'], btn: 'Vorteil berechnen', note: 'Keine Einkommensgarantie: Tatsächliche Einnahmen variieren je nach Fahrt und Region.' },
    status: { subject: 'FAVR in {city}: aktueller Stand', counts: 'In {city} stehen jetzt {partners} Fahrer und {riders} Kunden auf der Warteliste.', growing: 'Das Interesse in {city} wächst.', body: 'Wir starten Stadt für Stadt, sobald es genug Fahrer und Kunden gibt. Du erfährst es sofort, wenn FAVR in {city} startet.', invite: 'Soll FAVR schneller nach {city} kommen? Teile die Warteliste mit Kollegen und Freunden.', btn: 'FAVR teilen' },
    page: { confirmTitle: 'Anmeldung bestätigen', confirmBtn: 'Bestätigen', confirmed: 'Geschafft! Deine Anmeldung ist bestätigt.', unsubTitle: 'Von FAVR-E-Mails abmelden?', unsubBtn: 'Abmelden', unsubscribed: 'Du bist abgemeldet und erhältst keine Wartelisten-E-Mails mehr.', invalid: 'Dieser Link ist ungültig oder abgelaufen.', back: 'Zu favr-eu.com' },
  },
  fr: {
    hello: 'Bonjour,',
    confirmBtn: 'Confirmer mon inscription',
    confirmNote: 'Vous ne vous êtes pas inscrit ? Vous pouvez ignorer cet e-mail.',
    footer: 'Vous recevez cet e-mail car vous vous êtes inscrit à la liste d’attente de FAVR Europe.',
    unsubscribe: 'Se désinscrire',
    welcome: {
      rider: { subject: 'Confirmez votre place sur la liste d’attente FAVR', body: ['Merci pour votre inscription pour {city}. Confirmez votre adresse e-mail et nous vous tiendrons informé du lancement de FAVR dans votre ville.', 'Avec FAVR, les chauffeurs fixent leur prix et vous payez 1 € par course. Pas de tarification dynamique automatique.'] },
      partner: { subject: 'Confirmez votre inscription comme partenaire FAVR', body: ['Merci de votre intérêt pour conduire avec FAVR à {city}. Confirmez votre adresse e-mail et nous vous expliquerons étape par étape ce qu’il vous faut pour démarrer.', 'Avec FAVR, vous fixez votre prix et vous en gardez 100 %. Les nouveaux partenaires ont 30 jours gratuits, puis 100 € par mois.'] },
    },
    req: { subject: 'De quoi avez-vous besoin pour démarrer avec FAVR ?', body: ['Soyez prêt dès que FAVR sera lancé à {city}. Les règles exactes varient selon le pays et la ville ; nous vérifions vos autorisations et votre identité avant l’activation.'], list: ['Un permis de conduire et une pièce d’identité valides', 'La ou les autorisations de transport de personnes exigées dans votre pays et votre ville', 'Une assurance couvrant le transport professionnel de personnes', 'Une immatriculation d’entreprise, si votre pays l’exige'], outro: 'Conseil : réglez dès maintenant ce qui manque, les démarches prennent souvent quelques semaines.' },
    earn: { subject: 'Comment gagner avec FAVR', body: ['Avec FAVR, vous fixez le prix de la course et vous en gardez 100 %. Le client paie 1 € de frais de transaction ; FAVR ne prend aucune commission.', 'Vos 30 premiers jours sont gratuits. Ensuite, vous payez un abonnement fixe de 100 € par mois, quel que soit votre volume. Vos propres frais professionnels restent à votre charge.', 'Curieux de savoir ce que cela représente pour vous ? Faites le calcul avec vos propres chiffres.'], btn: 'Calculer votre avantage', note: 'Aucune garantie de revenus : les gains réels varient selon la course et la région.' },
    status: { subject: 'FAVR à {city} : où en sommes-nous ?', counts: 'À {city}, {partners} chauffeurs et {riders} clients sont désormais inscrits sur la liste d’attente.', growing: 'L’intérêt pour FAVR grandit à {city}.', body: 'Nous lançons ville par ville dès qu’il y a assez de chauffeurs et de clients. Vous serez prévenu dès que FAVR sera disponible à {city}.', invite: 'Vous voulez FAVR plus vite à {city} ? Partagez la liste d’attente avec d’autres chauffeurs et vos amis.', btn: 'Partager FAVR' },
    page: { confirmTitle: 'Confirmez votre inscription', confirmBtn: 'Confirmer', confirmed: 'C’est fait ! Votre inscription est confirmée.', unsubTitle: 'Se désinscrire des e-mails FAVR ?', unsubBtn: 'Se désinscrire', unsubscribed: 'Vous êtes désinscrit et ne recevrez plus d’e-mails de la liste d’attente.', invalid: 'Ce lien est invalide ou a expiré.', back: 'Aller sur favr-eu.com' },
  },
  es: {
    hello: 'Hola:',
    confirmBtn: 'Confirmar mi registro',
    confirmNote: '¿No te has registrado? Puedes ignorar este correo.',
    footer: 'Recibes este correo porque te uniste a la lista de espera de FAVR Europe.',
    unsubscribe: 'Darse de baja',
    welcome: {
      rider: { subject: 'Confirma tu plaza en la lista de espera de FAVR', body: ['Gracias por registrarte para {city}. Confirma tu correo y te mantendremos al tanto del lanzamiento de FAVR en tu ciudad.', 'En FAVR, los conductores fijan su propio precio y tú pagas 1 € por viaje. Sin tarifas dinámicas automáticas.'] },
      partner: { subject: 'Confirma tu registro como socio de FAVR', body: ['Gracias por tu interés en conducir con FAVR en {city}. Confirma tu correo y te explicaremos paso a paso lo que necesitas para empezar.', 'En FAVR fijas tu propia tarifa y te quedas con el 100 %. Los nuevos socios tienen 30 días gratis y después 100 € al mes.'] },
    },
    req: { subject: '¿Qué necesitas para empezar con FAVR?', body: ['Prepárate para cuando FAVR llegue a {city}. Las normas exactas varían según el país y la ciudad; antes de la activación comprobamos tus licencias y tu identidad.'], list: ['Permiso de conducir y documento de identidad válidos', 'La(s) licencia(s) de transporte de pasajeros exigidas en tu país y ciudad', 'Un seguro que cubra el transporte profesional de pasajeros', 'Alta como empresa o autónomo, si tu país lo exige'], outro: 'Consejo: resuelve ya lo que te falte; los trámites suelen tardar unas semanas.' },
    earn: { subject: 'Así se gana con FAVR', body: ['En FAVR tú fijas la tarifa y te quedas con el 100 %. El cliente paga 1 € de gastos de transacción; FAVR no cobra comisión.', 'Tus primeros 30 días son gratis. Después pagas una cuota fija de 100 € al mes, conduzcas lo que conduzcas. Tus propios gastos de actividad corren por tu cuenta.', '¿Quieres saber qué significa para ti? Calcúlalo con tus propias cifras.'], btn: 'Calcula tu ventaja', note: 'Sin garantía de ingresos: los ingresos reales varían según el viaje y la región.' },
    status: { subject: 'FAVR en {city}: novedades', counts: 'En {city} ya hay {partners} conductores y {riders} clientes en la lista de espera.', growing: 'El interés en {city} está creciendo.', body: 'Lanzamos ciudad por ciudad cuando hay suficientes conductores y clientes. Te avisaremos en cuanto FAVR esté disponible en {city}.', invite: '¿Quieres FAVR antes en {city}? Comparte la lista de espera con otros conductores y amigos.', btn: 'Compartir FAVR' },
    page: { confirmTitle: 'Confirma tu registro', confirmBtn: 'Confirmar', confirmed: '¡Listo! Tu registro está confirmado.', unsubTitle: '¿Darte de baja de los correos de FAVR?', unsubBtn: 'Darse de baja', unsubscribed: 'Te has dado de baja y ya no recibirás correos de la lista de espera.', invalid: 'Este enlace no es válido o ha caducado.', back: 'Ir a favr-eu.com' },
  },
  pt: {
    hello: 'Olá,',
    confirmBtn: 'Confirmar a minha inscrição',
    confirmNote: 'Não te inscreveste? Podes ignorar este e-mail.',
    footer: 'Recebes este e-mail porque te inscreveste na lista de espera da FAVR Europe.',
    unsubscribe: 'Cancelar subscrição',
    welcome: {
      rider: { subject: 'Confirma o teu lugar na lista de espera da FAVR', body: ['Obrigado pela tua inscrição para {city}. Confirma o teu e-mail e mantemos-te informado sobre o lançamento da FAVR na tua cidade.', 'Na FAVR, os motoristas definem o seu próprio preço e tu pagas 1 € por viagem. Sem tarifas dinâmicas automáticas.'] },
      partner: { subject: 'Confirma a tua inscrição como parceiro FAVR', body: ['Obrigado pelo teu interesse em conduzir com a FAVR em {city}. Confirma o teu e-mail e explicamos-te passo a passo o que precisas para começar.', 'Na FAVR defines o teu preço e ficas com 100 % dele. Novos parceiros têm 30 dias grátis e depois 100 € por mês.'] },
    },
    req: { subject: 'O que precisas para começar com a FAVR?', body: ['Fica pronto para quando a FAVR chegar a {city}. As regras exatas variam por país e cidade; antes da ativação verificamos as tuas licenças e a tua identidade.'], list: ['Carta de condução e documento de identificação válidos', 'A(s) licença(s) de transporte de passageiros exigidas no teu país e cidade', 'Um seguro que cubra o transporte profissional de passageiros', 'Registo de atividade ou empresa, se o teu país o exigir'], outro: 'Dica: trata já do que falta, os pedidos demoram muitas vezes algumas semanas.' },
    earn: { subject: 'Como se ganha com a FAVR', body: ['Na FAVR defines o preço da viagem e ficas com 100 % dele. O cliente paga 1 € de taxa de transação; a FAVR não cobra comissão.', 'Os primeiros 30 dias são grátis. Depois pagas uma assinatura fixa de 100 € por mês, independentemente de quanto conduzes. Os teus próprios custos de atividade ficam a teu cargo.', 'Queres saber o que isso significa para ti? Faz as contas com os teus próprios números.'], btn: 'Calcula a tua vantagem', note: 'Sem garantia de rendimento: os ganhos reais variam por viagem e região.' },
    status: { subject: 'FAVR em {city}: ponto da situação', counts: 'Em {city} já há {partners} motoristas e {riders} clientes na lista de espera.', growing: 'O interesse em {city} está a crescer.', body: 'Lançamos cidade a cidade quando há motoristas e clientes suficientes. Avisamos-te assim que a FAVR estiver disponível em {city}.', invite: 'Queres a FAVR mais cedo em {city}? Partilha a lista de espera com outros motoristas e amigos.', btn: 'Partilhar a FAVR' },
    page: { confirmTitle: 'Confirma a tua inscrição', confirmBtn: 'Confirmar', confirmed: 'Feito! A tua inscrição está confirmada.', unsubTitle: 'Cancelar os e-mails da FAVR?', unsubBtn: 'Cancelar subscrição', unsubscribed: 'A tua subscrição foi cancelada. Não vais receber mais e-mails da lista de espera.', invalid: 'Este link é inválido ou expirou.', back: 'Ir para favr-eu.com' },
  },
  it: {
    hello: 'Ciao,',
    confirmBtn: 'Conferma la mia iscrizione',
    confirmNote: 'Non ti sei iscritto? Puoi ignorare questa email.',
    footer: 'Ricevi questa email perché ti sei iscritto alla lista d’attesa di FAVR Europe.',
    unsubscribe: 'Annulla iscrizione',
    welcome: {
      rider: { subject: 'Conferma il tuo posto nella lista d’attesa FAVR', body: ['Grazie per l’iscrizione per {city}. Conferma il tuo indirizzo email e ti terremo aggiornato sul lancio di FAVR nella tua città.', 'Con FAVR gli autisti fissano il proprio prezzo e tu paghi 1 € a corsa. Nessuna tariffa dinamica automatica.'] },
      partner: { subject: 'Conferma la tua iscrizione come partner FAVR', body: ['Grazie per il tuo interesse a guidare con FAVR a {city}. Conferma il tuo indirizzo email e ti spiegheremo passo dopo passo cosa ti serve per iniziare.', 'Con FAVR fissi tu la tariffa e ne tieni il 100 %. I nuovi partner hanno 30 giorni gratuiti, poi 100 € al mese.'] },
    },
    req: { subject: 'Cosa ti serve per iniziare con FAVR?', body: ['Fatti trovare pronto quando FAVR arriverà a {city}. Le regole esatte variano per paese e città; prima dell’attivazione verifichiamo le tue licenze e la tua identità.'], list: ['Patente di guida e documento d’identità validi', 'La licenza o le licenze per il trasporto di persone richieste nel tuo paese e nella tua città', 'Un’assicurazione che copra il trasporto professionale di persone', 'Una registrazione d’impresa o partita IVA, se richiesta nel tuo paese'], outro: 'Consiglio: sistema subito ciò che manca, le pratiche richiedono spesso alcune settimane.' },
    earn: { subject: 'Come si guadagna con FAVR', body: ['Con FAVR fissi tu il prezzo della corsa e ne tieni il 100 %. Il cliente paga 1 € di commissione di transazione; FAVR non trattiene commissioni.', 'I primi 30 giorni sono gratuiti. Poi paghi un abbonamento fisso di 100 € al mese, qualunque sia il tuo volume. I tuoi costi d’impresa restano a tuo carico.', 'Vuoi sapere cosa significa per te? Fai il calcolo con i tuoi numeri.'], btn: 'Calcola il tuo vantaggio', note: 'Nessuna garanzia di guadagno: i guadagni effettivi variano per corsa e regione.' },
    status: { subject: 'FAVR a {city}: gli ultimi aggiornamenti', counts: 'A {city} ci sono ora {partners} autisti e {riders} clienti in lista d’attesa.', growing: 'L’interesse a {city} sta crescendo.', body: 'Lanciamo città per città quando ci sono abbastanza autisti e clienti. Ti avviseremo non appena FAVR sarà disponibile a {city}.', invite: 'Vuoi FAVR prima a {city}? Condividi la lista d’attesa con altri autisti e amici.', btn: 'Condividi FAVR' },
    page: { confirmTitle: 'Conferma la tua iscrizione', confirmBtn: 'Conferma', confirmed: 'Fatto! La tua iscrizione è confermata.', unsubTitle: 'Annullare l’iscrizione alle email FAVR?', unsubBtn: 'Annulla iscrizione', unsubscribed: 'Iscrizione annullata. Non riceverai più email dalla lista d’attesa.', invalid: 'Questo link non è valido o è scaduto.', back: 'Vai su favr-eu.com' },
  },
  tr: {
    hello: 'Merhaba,',
    confirmBtn: 'Kaydımı onayla',
    confirmNote: 'Kayıt olmadıysan bu e-postayı dikkate alma.',
    footer: 'Bu e-postayı FAVR Europe bekleme listesine kaydolduğun için alıyorsun.',
    unsubscribe: 'Abonelikten çık',
    welcome: {
      rider: { subject: 'FAVR bekleme listesindeki yerini onayla', body: ['{city} için kaydolduğun için teşekkürler. E-posta adresini onayla, FAVR şehrinde başladığında seni haberdar edelim.', 'FAVR’da sürücüler fiyatı kendileri belirler, sen yolculuk başına 1 € ödersin. Otomatik yoğunluk fiyatlandırması yok.'] },
      partner: { subject: 'FAVR iş ortağı kaydını onayla', body: ['{city} şehrinde FAVR ile sürüş yapmaya gösterdiğin ilgi için teşekkürler. E-posta adresini onayla, başlamak için neye ihtiyacın olduğunu adım adım anlatalım.', 'FAVR’da yolculuk ücretini sen belirlersin ve %100’ü sende kalır. Yeni iş ortakları 30 gün ücretsiz kullanır, ardından aylık 100 € öder.'] },
    },
    req: { subject: 'FAVR ile başlamak için neye ihtiyacın var?', body: ['FAVR {city} şehrinde başladığı anda hazır ol. Kurallar ülkeye ve şehre göre değişir; hesabını etkinleştirmeden önce izinlerini ve kimliğini kontrol ediyoruz.'], list: ['Geçerli sürücü belgesi ve kimlik', 'Ülkende ve şehrinde gerekli olan yolcu taşımacılığı izin(ler)i', 'Ticari yolcu taşımacılığını kapsayan bir sigorta', 'Ülkende zorunluysa işletme kaydı'], outro: 'İpucu: eksiklerini şimdiden tamamla, başvurular genellikle birkaç hafta sürer.' },
    earn: { subject: 'FAVR ile nasıl kazanırsın?', body: ['FAVR’da yolculuk ücretini sen belirlersin ve %100’ü sende kalır. Müşteri 1 € işlem ücreti öder; FAVR komisyon almaz.', 'İlk 30 gün ücretsiz. Ardından ne kadar sürersen sür, aylık sabit 100 € abonelik ödersin. Kendi işletme giderlerin sana aittir.', 'Bunun senin için ne anlama geldiğini merak ediyor musun? Kendi rakamlarınla hesapla.'], btn: 'Avantajını hesapla', note: 'Gelir garantisi yoktur: gerçek kazançlar yolculuğa ve bölgeye göre değişir.' },
    status: { subject: '{city} şehrinde FAVR: son durum', counts: '{city} şehrinde bekleme listesinde şu anda {partners} sürücü ve {riders} müşteri var.', growing: '{city} şehrinde ilgi artıyor.', body: 'Yeterli sürücü ve müşteri olduğunda şehir şehir başlıyoruz. FAVR {city} şehrinde başladığı anda sana haber vereceğiz.', invite: 'FAVR’ın {city} şehrine daha erken gelmesini ister misin? Bekleme listesini diğer sürücüler ve arkadaşlarınla paylaş.', btn: 'FAVR’ı paylaş' },
    page: { confirmTitle: 'Kaydını onayla', confirmBtn: 'Onayla', confirmed: 'Tamam! Kaydın onaylandı.', unsubTitle: 'FAVR e-postalarından çıkmak istiyor musun?', unsubBtn: 'Abonelikten çık', unsubscribed: 'Abonelikten çıktın. Artık bekleme listesi e-postaları almayacaksın.', invalid: 'Bu bağlantı geçersiz veya süresi dolmuş.', back: 'favr-eu.com’a git' },
  },
};

export const copy = lang => C[lang] || C.en;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
// Title-case for display ("den haag" -> "Den Haag"); the stored value keeps what the person typed.
export const cityName = s => String(s).trim().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

export function links(entry) {
  const e = encodeURIComponent(entry.email);
  return {
    confirm: `${SITE}/api/confirm?e=${e}&t=${sign('confirm', entry.email)}&l=${entry.lang}`,
    unsubscribe: `${SITE}/api/unsubscribe?e=${e}&t=${sign('unsubscribe', entry.email)}&l=${entry.lang}`,
    site: `${SITE}/${entry.lang}/`,
    calculator: `${SITE}/${entry.lang}/?utm_source=waitlist&utm_medium=email&utm_campaign=partner_earnings#earnings`,
    share: `${SITE}/${entry.lang}/?utm_source=referral&utm_medium=email&utm_campaign=waitlist_${entry.role}#launch`,
  };
}

function layout(lang, { paragraphs = [], list = [], button, after = [] }, unsubscribeUrl) {
  const c = copy(lang);
  const p = t => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#22152f">${t}</p>`;
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#f5f1fa;font-family:Arial,Helvetica,sans-serif">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1fa;padding:24px 12px"><tr><td align="center">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">` +
    `<tr><td style="background:#54258c;padding:20px 28px;color:#ffffff;font-size:22px;font-weight:bold;letter-spacing:.5px">FAVR Europe</td></tr>` +
    `<tr><td style="padding:28px">` + p(esc(c.hello)) + paragraphs.map(t => p(esc(t))).join('') +
    (list.length ? `<ul style="margin:0 0 16px;padding-left:20px;font-size:16px;line-height:1.6;color:#22152f">${list.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '') +
    (button ? `<p style="margin:8px 0 20px"><a href="${esc(button.url)}" style="display:inline-block;background:#54258c;color:#ffffff;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:999px">${esc(button.label)}</a></p>` : '') +
    after.map(t => `<p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#6b5a7d">${esc(t)}</p>`).join('') +
    `</td></tr><tr><td style="padding:18px 28px;border-top:1px solid #eee6f5;font-size:12px;line-height:1.5;color:#8a7b98">${esc(c.footer)}` +
    (unsubscribeUrl ? ` <a href="${esc(unsubscribeUrl)}" style="color:#8a7b98">${esc(c.unsubscribe)}</a>` : '') +
    `</td></tr></table></td></tr></table></body></html>`;
}

function message(entry, from, subject, html, unsubscribeUrl, tag) {
  return {
    from, to: [entry.email], subject, html,
    headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    tags: [{ name: 'flow', value: tag }, { name: 'role', value: entry.role }, { name: 'lang', value: entry.lang }],
  };
}

// Sent right after signup: asks to confirm (double opt-in).
export function welcomeEmail(entry, from) {
  const c = copy(entry.lang), l = links(entry), city = cityName(entry.cityLabel || entry.city);
  const w = c.welcome[entry.role];
  const html = layout(entry.lang, {
    paragraphs: w.body.map(t => fill(t, { city })),
    button: { url: l.confirm, label: c.confirmBtn },
    after: [c.confirmNote],
  }, l.unsubscribe);
  return message(entry, from, fill(w.subject, { city }), html, l.unsubscribe, 'welcome');
}

// Follow-up emails. `counts` = { partner, rider } for the person's city.
export function followUpEmail(step, entry, from, counts) {
  const c = copy(entry.lang), l = links(entry), city = cityName(entry.cityLabel || entry.city);
  let subject, body;
  if (step === 'requirements') {
    subject = c.req.subject;
    body = { paragraphs: c.req.body.map(t => fill(t, { city })), list: c.req.list, after: [c.req.outro] };
  } else if (step === 'earnings') {
    subject = c.earn.subject;
    body = { paragraphs: c.earn.body, button: { url: l.calculator, label: c.earn.btn }, after: [c.earn.note] };
  } else if (step === 'status') {
    subject = fill(c.status.subject, { city });
    const total = (counts?.partner || 0) + (counts?.rider || 0);
    // Small numbers look discouraging; only show them once there is real momentum.
    const first = total >= 20
      ? fill(c.status.counts, { city, partners: counts.partner, riders: counts.rider })
      : fill(c.status.growing, { city });
    body = { paragraphs: [first, fill(c.status.body, { city }), fill(c.status.invite, { city })], button: { url: l.share, label: c.status.btn } };
  } else throw Error('unknown step ' + step);
  return message(entry, from, subject, layout(entry.lang, body, l.unsubscribe), l.unsubscribe, 'followup_' + step);
}

// Minimal page for confirm / unsubscribe links (GET shows a button, POST does the action,
// so that email link scanners cannot confirm or unsubscribe by just opening the link).
export function page(lang, title, { message: msg, form } = {}) {
  const c = copy(lang);
  return `<!doctype html><html lang="${esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · FAVR Europe</title>` +
    `<style>body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#f5f1fa;color:#22152f;display:grid;place-items:center;min-height:100vh}main{background:#fff;border-radius:16px;padding:32px;max-width:440px;margin:16px;text-align:center}h1{font-size:22px;color:#54258c}button{background:#54258c;color:#fff;border:0;border-radius:999px;padding:13px 24px;font-size:16px;font-weight:bold;cursor:pointer}a{color:#54258c}</style></head>` +
    `<body><main><h1>${esc(title)}</h1>${msg ? `<p>${esc(msg)}</p>` : ''}` +
    (form ? `<form method="post"><input type="hidden" name="e" value="${esc(form.e)}"><input type="hidden" name="t" value="${esc(form.t)}"><button type="submit">${esc(form.label)}</button></form>` : '') +
    `<p style="margin-top:24px"><a href="${SITE}/${esc(lang)}/">${esc(c.page.back)}</a></p></main></body></html>`;
}
