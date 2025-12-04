
//cd "C:\Users\esral\OneDrive\Masaüstü\Js"

const readline = require('readline');

// Özel exception
class KuantumCokusuException extends Error {
  constructor(id) {
    super(`Kuantum Çöküşü! Patlayan nesne ID: ${id}`);
    this.name = 'KuantumCokusuException';
    this.patlayanId = id;
  }
}

// Abstract benzeri temel sınıf
class KuantumNesnesi {
  constructor(id, baslangicStabilite, tehlikeSeviyesi) {
    this.id = id;
    this._stabilite = 100;
    this.stabilite = baslangicStabilite; // setter ile kontrol edilir
    this.tehlikeSeviyesi = this._clampTehlike(tehlikeSeviyesi);
  }

  _clampTehlike(v) {
    if (v < 1) return 1;
    if (v > 10) return 10;
    return v;
  }

  get stabilite() {
    return this._stabilite;
  }

  set stabilite(value) {
    if (value > 100) {
      this._stabilite = 100;
      return;
    }
    if (value <= 0) {
      this._stabilite = 0;
      // stabilite 0 veya altı ise KuantumÇöküşü fırlat
      throw new KuantumCokusuException(this.id);
    }
    this._stabilite = value;
  }

  // "Abstract" metod
  analizEt() {
    throw new Error('analizEt() alt sınıfta implement edilmeli');
  }

  durumBilgisi() {
    return `ID: ${this.id} | Stabilite: ${this.stabilite.toFixed(2)} | Tehlike: ${this.tehlikeSeviyesi}`;
  }

  // yardımcı: stabilite azalt/arti
  _azaltStabilite(miktar) {
    this.stabilite = this.stabilite - miktar;
  }

  _arttirStabilite(miktar) {
    this.stabilite = this.stabilite + miktar;
  }
}

// Somut sınıflar
class VeriPaketi extends KuantumNesnesi {
  constructor(id, baslangicStabilite) {
    super(id, baslangicStabilite, 1);
  }

  analizEt() {
    console.log('Veri içeriği okundu.');
    this._azaltStabilite(5);
  }
}

class KaranlikMadde extends KuantumNesnesi {
  constructor(id, baslangicStabilite) {
    super(id, baslangicStabilite, 7);
  }

  analizEt() {
    console.log('Karanlık madde analizi başladı...');
    this._azaltStabilite(15);
  }

  AcilDurumSogutmasi() {
    console.log('Karanlık madde için acil soğutma uygulandı.');
    this._arttirStabilite(50);
  }
}

class AntiMadde extends KuantumNesnesi {
  constructor(id, baslangicStabilite) {
    super(id, baslangicStabilite, 10);
  }

  analizEt() {
    console.log('Evrenin dokusu titriyor...');
    this._azaltStabilite(25);
  }

  AcilDurumSogutmasi() {
    console.log('Antimaddeye yönelik acil soğutma uygulandı.');
    this._arttirStabilite(50);
  }
}

// Yardımcı: rastgele ID
function rastgeleId() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

// Readline promisify
function soru(s) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  return new Promise(resolve => {
    rl.question(s, answer => {
      rl.close();
      resolve(answer);
    });
  });
}

// Main oyun döngüsü
(async function main() {
  console.log('=== KUANTUM KAOS YÖNETİMİ: OMEGA SEKTÖRÜ ===\n');

  const envanter = [];

  try {
    while (true) {
      // Her döngü başında tüm nesnelerin pasif stabilite kaybı: -1
      for (let i = 0; i < envanter.length; i++) {
        try {
          // Pasif azalma
          envanter[i].stabilite = envanter[i].stabilite - 1;
        } catch (err) {
          if (err instanceof KuantumCokusuException) throw err;
          else throw err;
        }
      }

      console.log('\nKUANTUM AMBARI KONTROL PANELİ');
      console.log('1. Yeni Nesne Ekle (Rastgele Veri/Karanlık Madde/Anti Madde üretir)');
      console.log('2. Tüm Envanteri Listele (Durum Raporu)');
      console.log("3. Nesneyi Analiz Et (ID isteyerek)");
      console.log('4. Acil Durum Soğutması Yap (Sadece IKritik olanlar için!)');
      console.log('5. Çikis');

      const secim = (await soru('Seçiminiz: ')).trim();

      switch (secim) {
        case '1': {
          const tip = Math.floor(Math.random() * 3); // 0,1,2
          const id = rastgeleId();
          const basStab = Math.floor(Math.random() * (101 - 30)) + 30; // 30-100
          let yeni = null;
          if (tip === 0) yeni = new VeriPaketi(id, basStab);
          else if (tip === 1) yeni = new KaranlikMadde(id, basStab);
          else yeni = new AntiMadde(id, basStab);

          envanter.push(yeni);
          console.log(`Yeni nesne eklendi: ${yeni.durumBilgisi()}`);
          break;
        }

        case '2': {
          console.log('\n--- ENVANTER DURUM RAPORU ---');
          if (envanter.length === 0) console.log('Envanter boş.');
          else {
            envanter.forEach(n => console.log(n.durumBilgisi()));
          }
          break;
        }

        case '3': {
          const idAnaliz = (await soru("Analiz edilecek nesnenin ID'sini girin: ")).trim();
          const nesneAnaliz = envanter.find(n => n.id.toLowerCase() === idAnaliz.toLowerCase());
          if (!nesneAnaliz) {
            console.log('Böyle bir ID bulunamadi.');
            break;
          }
          try {
            nesneAnaliz.analizEt();
            console.log('Analiz sonrasi: ' + nesneAnaliz.durumBilgisi());
          } catch (err) {
            if (err instanceof KuantumCokusuException) throw err;
            else throw err;
          }
          break;
        }

        case '4': {
          const idSogut = (await soru("Soğutulacak nesnenin ID'sini girin: ")).trim();
          const nesneSogut = envanter.find(n => n.id.toLowerCase() === idSogut.toLowerCase());
          if (!nesneSogut) {
            console.log('Böyle bir ID bulunamadi.');
            break;
          }

          // Type checking: IKritik uygulanmış mı? 
          if (typeof nesneSogut.AcilDurumSogutmasi !== 'function') {
            console.log('Bu nesne soğutulamaz!');
            break;
          }

          try {
            nesneSogut.AcilDurumSogutmasi();
            console.log('Soğutma sonrasi: ' + nesneSogut.durumBilgisi());
          } catch (err) {
            if (err instanceof KuantumCokusuException) throw err;
            else throw err;
          }

          break;
        }

        case '5':
          console.log('Cikis yapılıyor. Güvenli bir şekilde terk ediliyor...');
          process.exit(0);
          break;

        default:
          console.log('Geçersiz seçim. Tekrar deneyin.');
      }
    }
  } catch (ex) {
    if (ex instanceof KuantumCokusuException) {
      console.log();
      console.log('**************************************************');
      console.log('SİSTEM ÇÖKTÜ! TAHLİYE BAŞLATILIYOR...');
      console.log(ex.message);
      console.log('**************************************************');
      process.exit(0);
    } else {
      console.error('Beklenmeyen hata:', ex);
      process.exit(1);
    }
  }
})();
