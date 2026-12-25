window.tcKontrol = function(input) {
    input.value = input.value.replace(/[^0-9]/g, '');
    if (input.value.length > 11) {
        input.value = input.value.slice(0, 11);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. GİRİŞ İŞLEMLERİ
    const girisForm = document.getElementById('girisForm');
    if (girisForm) {
        girisForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const ad = document.getElementById('ad').value;
            const tc = document.getElementById('tc').value;

            if(tc.length !== 11) {
                alert("TC Kimlik Numarası 11 haneli olmalıdır!");
                return;
            }

            try {
                const response = await fetch('http://127.0.0.1:3000/api/giris', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ad, tc })
                });

                const data = await response.json();

                if (response.ok) {
                    alert(data.message); 
                    localStorage.setItem('aktifKullaniciAdi', ad); 
                    localStorage.setItem('aktifKullaniciTC', tc); 
                    
                    const profilTamam = localStorage.getItem('profilTamamlandi_' + tc);
                    
                    if(profilTamam === 'evet') {
                        window.location.href = 'anasayfa.html';
                    } else {
                        window.location.href = 'kisiselbilgiler.html';
                    }
                } else {
                    alert('Hata: ' + data.message); 
                }
            } catch (error) {
                console.error('Giriş hatası:', error);
                alert('Sunucuya bağlanılamadı. Node.js sunucusunun açık olduğundan emin olun.');
            }
        });
    }

    // 2. KAYIT İŞLEMLERİ
    const kayitForm = document.getElementById('kayitForm');
    if (kayitForm) {
        kayitForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const adSoyad = document.getElementById('adSoyad').value;
            const tc = document.getElementById('tc').value;
            const dogumTarihi = document.getElementById('dogumTarihi').value;

            if(tc.length !== 11) {
                alert("TC Kimlik Numarası 11 haneli olmalıdır!");
                return;
            }

            try {
                const response = await fetch('http://127.0.0.1:3000/api/kayit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ adSoyad, tc, dogumTarihi })
                });

                const data = await response.json();

                if (response.ok) {
                    alert(data.message); 
                    window.location.href = 'giris.html'; 
                } else {
                    alert('Hata: ' + data.message); 
                }
            } catch (error) {
                console.error('Bağlantı hatası:', error);
                alert('Sunucuya bağlanılamadı. Lütfen sunucunun açık olduğundan emin olun.');
            }
        });
    }

    // İSİM YAZDIRMA
    const adAlani = document.getElementById('kullaniciAdAlani');
    if(adAlani) {
        const girisYapanAd = localStorage.getItem('aktifKullaniciAdi');
        adAlani.innerText = girisYapanAd ? girisYapanAd.toUpperCase() : "MISAFIR KULLANICI";
    }

// ORGAN BAĞIŞI KONTROLÜ
    const organBagisiKutusu = document.getElementById('organBagisiKutusu');
    if (organBagisiKutusu) {
        const aktifTC = localStorage.getItem('aktifKullaniciTC');
        const bagisDurumu = localStorage.getItem('organBagisi_' + aktifTC);

        if (bagisDurumu === 'onaylandi') {
            // 2. sayfaya gitmesini tamamen engelle
            organBagisiKutusu.removeAttribute('href');
            organBagisiKutusu.style.cursor = 'pointer';

            organBagisiKutusu.innerHTML = `
                <i class="fa-solid fa-address-card" style="color: #10b981; font-size: 24px; margin-bottom: 12px; padding: 8px; border: 2px solid #10b981; border-radius: 50%;"></i>
                <span style="font-weight: 700; font-size: 16px; color: #10b981; margin-bottom: 5px;">Bağışçısınız</span>
                <span style="font-size: 12px; color: #475569; font-weight: normal; text-align: left; line-height: 1.4;">İnsanlığa yaptığınız katkı için teşekkür ederiz.</span>
            `;

            organBagisiKutusu.onclick = function(e) {
                e.preventDefault();
                const modal = document.getElementById('bilgiModal');
                if (modal) {
                    let kayitTarihi = localStorage.getItem('bagisTarihi_' + aktifTC);
                    let kayitSaati = localStorage.getItem('bagisSaati_' + aktifTC);
                    let kayitGunu = localStorage.getItem('bagisGunu_' + aktifTC);
                    let bagislananOrganlar = localStorage.getItem('bagislananOrganlar_' + aktifTC) || 'Tüm Doku ve Organlar';

                    if (!kayitTarihi) {
                        const simdi = new Date();
                        const gunler = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
                        kayitTarihi = simdi.toLocaleDateString('tr-TR');
                        kayitSaati = simdi.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
                        kayitGunu = gunler[simdi.getDay()];

                        localStorage.setItem('bagisTarihi_' + aktifTC, kayitTarihi);
                        localStorage.setItem('bagisSaati_' + aktifTC, kayitSaati);
                        localStorage.setItem('bagisGunu_' + aktifTC, kayitGunu);
                    }

                    document.getElementById('bilgiBaslik').innerText = 'Organ Bağışçısı Detayları';
                    document.getElementById('bilgiIcerik').innerHTML = `
                        <div style="text-align: left; font-size: 14px; margin-top: 10px; color: #334155;">
                            <p style="margin-bottom: 15px; text-align: center;">İnsanlığa yaptığınız bu eşsiz katkı için teşekkür ederiz!</p>
                            <div style="background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                                <p style="margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0;"><strong><i class="fa-solid fa-hand-holding-heart" style="color:#0284c7; width:20px;"></i> Bağışlanan:</strong> ${bagislananOrganlar}</p>
                                <p style="margin-bottom: 8px;"><strong><i class="fa-regular fa-calendar-days" style="color:#0284c7; width:20px;"></i> Tarih:</strong> ${kayitTarihi}</p>
                                <p style="margin-bottom: 8px;"><strong><i class="fa-regular fa-calendar" style="color:#0284c7; width:20px;"></i> Gün:</strong> ${kayitGunu}</p>
                                <p style="margin-bottom: 0;"><strong><i class="fa-regular fa-clock" style="color:#0284c7; width:20px;"></i> Saat:</strong> ${kayitSaati}</p>
                            </div>
                        </div>
                    `;

                    const ikon = document.getElementById('bilgiİkon');
                    ikon.className = 'fa-solid fa-heart-circle-check';
                    ikon.style.color = '#10b981';

                    const formAlani = modal.querySelector('.modal-box');
                    const eskiButonlar = formAlani.querySelectorAll('.bagis-iptal-btn');
                    eskiButonlar.forEach(btn => btn.remove());

                    // Değiştir ve İptal Et butonlarını yan yana ekle
                    const butonGrubu = document.createElement('div');
                    butonGrubu.className = 'bagis-iptal-btn';
                    butonGrubu.style.cssText = 'display: flex; gap: 10px; margin-top: 12px;';

                    const degistirButonu = document.createElement('button');
                    degistirButonu.className = 'update-btn';
                    degistirButonu.style.cssText = 'flex: 1; background-color: #f59e0b; margin-top: 0;';
                    degistirButonu.innerText = 'Bağışı Değiştir';
                    degistirButonu.onclick = function() {
                        window.location.href = 'organbagisi.html';
                    };

                    const iptalButonu = document.createElement('button');
                    iptalButonu.className = 'update-btn';
                    iptalButonu.style.cssText = 'flex: 1; background-color: #ef4444; margin-top: 0;';
                    iptalButonu.innerText = 'Bağışımı İptal Et';
                    iptalButonu.onclick = function() {
                        if (confirm('Organ bağışınızı iptal etmek istediğinize emin misiniz?')) {
                            localStorage.removeItem('organBagisi_' + aktifTC);
                            localStorage.removeItem('bagisTarihi_' + aktifTC);
                            localStorage.removeItem('bagisSaati_' + aktifTC);
                            localStorage.removeItem('bagisGunu_' + aktifTC);
                            localStorage.removeItem('bagislananOrganlar_' + aktifTC);
                            alert('Organ bağışınız sistemden iptal edilmiştir.');
                            window.location.reload();
                        }
                    };

                    butonGrubu.appendChild(degistirButonu);
                    butonGrubu.appendChild(iptalButonu);
                    formAlani.appendChild(butonGrubu);
                    modal.style.display = 'flex';
                }
            };
        }
    }

    // 3. PROFİL VE SİGORTA AYARLARI KAYDI
    const ayarlarForm = document.getElementById('ayarlarForm');
    if(ayarlarForm) {
        ayarlarForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const aktifTC = localStorage.getItem('aktifKullaniciTC'); 
            
            const guncelVeriler = {
                babaAdi: document.getElementById('ayarBabaAdi').value,
                anneAdi: document.getElementById('ayarAnneAdi').value,
                kanGrubu: document.getElementById('ayarKanGrubu').value,
                sigorta: document.getElementById('ayarSigorta').value,
                telefon: document.getElementById('ayarTelefon').value,
                boy: document.getElementById('ayarBoy').value,
                kilo: document.getElementById('ayarKilo').value,
                adres: document.getElementById('ayarAdres').value,
                hastaliklar: document.getElementById('ayarHastaliklar').value
            };
            
            localStorage.setItem('profilVerileri_' + aktifTC, JSON.stringify(guncelVeriler));
            bilgiModalAc('Başarılı', 'Kişisel ve Sigorta bilgileriniz sisteme başarıyla kaydedildi.', 'fa-circle-check', '#10b981');
            ayarlarModalKapat();
        });
    }

    // 4. VERİTABANI API İLE YÜKLEMELER
    if (typeof randevuYukle === 'function') randevuYukle();
    if (typeof ziyaretleriYukle === 'function') ziyaretleriYukle();

    const randevuForm = document.getElementById('randevuForm');
    if(randevuForm) {
        randevuForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const aktifTC = localStorage.getItem('aktifKullaniciTC');
            
            const randevuVerisi = {
                tc: aktifTC,
                bolum: document.getElementById('randevuBolum').value,
                doktor: document.getElementById('randevuDoktor').value,
                tarih: document.getElementById('randevuTarih').value,
                saat: document.getElementById('randevuSaat').value
            };
            
            try {
                await fetch('http://127.0.0.1:3000/api/randevu', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(randevuVerisi)
                });
                bilgiModalAc('Randevu Onayı', 'Randevunuz veritabanına başarıyla kaydedildi.', 'fa-calendar-check', '#10b981');
                randevuModalKapat();
                randevuYukle(); 
                bildirimKontrol();
                ziyaretleriYukle();
            } catch(error) {
                bilgiModalAc('Hata', 'Randevu kaydedilemedi. Sunucu bağlantısını kontrol edin.', 'fa-triangle-exclamation', '#ef4444');
            }
        });
    }

    // ARAMA ÇUBUĞU İŞLEVİ
    const aramaInput = document.getElementById('aramaCubugu');
    if(aramaInput) {
        aramaInput.addEventListener('keypress', function(e) {
            if(e.key === 'Enter' && this.value.trim() !== '') {
                bilgiModalAc('Arama Sonucu', '"' + this.value + '" araması için sisteminizde eşleşen bir kayıt bulunamadı.', 'fa-magnifying-glass', '#64748b');
                this.value = '';
            }
        });
    }
});

// AÇILIR MENÜ GİZLE/GÖSTER
window.toggleDropdown = function() {
    const dropdown = document.getElementById("userDropdown");
    if(dropdown) dropdown.classList.toggle("show");
}

// AYARLAR MODALI İŞLEMLERİ
window.ayarlarModalAc = function() {
    const modal = document.getElementById('ayarlarModal');
    const aktifTC = localStorage.getItem('aktifKullaniciTC'); 
    
    if(modal) {
        modal.style.display = 'flex';
        document.getElementById("userDropdown").classList.remove("show");
        
        const kayitliVeriler = JSON.parse(localStorage.getItem('profilVerileri_' + aktifTC));
        
        if(kayitliVeriler) {
            document.getElementById('ayarBabaAdi').value = kayitliVeriler.babaAdi || '';
            document.getElementById('ayarAnneAdi').value = kayitliVeriler.anneAdi || '';
            document.getElementById('ayarKanGrubu').value = kayitliVeriler.kanGrubu || '';
            document.getElementById('ayarSigorta').value = kayitliVeriler.sigorta || '';
            document.getElementById('ayarTelefon').value = kayitliVeriler.telefon || '';
            document.getElementById('ayarBoy').value = kayitliVeriler.boy || '';
            document.getElementById('ayarKilo').value = kayitliVeriler.kilo || '';
            document.getElementById('ayarAdres').value = kayitliVeriler.adres || '';
            document.getElementById('ayarHastaliklar').value = kayitliVeriler.hastaliklar || '';
        } else {
            document.getElementById('ayarlarForm').reset();
        }
    }
}

window.ayarlarModalKapat = function() {
    document.getElementById('ayarlarModal').style.display = 'none';
}

// RANDEVU SİSTEMİ FONKSİYONLARI (VERİTABANINDAN)
window.randevuModalAc = function() {
    const modal = document.getElementById('randevuModal');
    if(modal) modal.style.display = 'flex';
}

window.randevuModalKapat = function() {
    document.getElementById('randevuModal').style.display = 'none';
}

// RANDEVU SİSTEMİ FONKSİYONLARI (Çoklu Listeleme ve Durum Kontrolü)
window.randevuYukle = async function() {
    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    let aktifAlan = document.getElementById('aktifRandevuAlani');
    
    if(aktifAlan) {
        try {
            const response = await fetch('http://127.0.0.1:3000/api/randevu/' + aktifTC);
            const data = await response.json();
            
            if(data.success && data.data) {
                const randevular = Array.isArray(data.data) ? data.data : [data.data];
                
                if(randevular.length > 0) {
                    let html = `<div style="max-height: 350px; overflow-y: auto; padding-right: 5px; display: flex; flex-direction: column; gap: 10px;">`;
                    
                    randevular.forEach(randevu => {
                        const randevuTarihiStr = randevu.tarih.split('T')[0]; 
                        const randevuZamani = new Date(randevuTarihiStr + 'T' + randevu.saat);
                        const simdi = new Date(); 
                        
                        const gectiMi = simdi >= randevuZamani;
                        const durumRengi = gectiMi ? '#64748b' : '#0284c7';
                        const arkaplanRengi = gectiMi ? '#f8fafc' : '#f0f9ff';
                        const borderRengi = gectiMi ? '#e2e8f0' : '#bae6fd';
                        const durumMetni = gectiMi ? 'Geçmiş Randevu' : 'Yaklaşan Randevu';
                        const formatliTarih = randevuTarihiStr.split('-').reverse().join('.');
                        
                        const iptalParametresi = randevu.id ? randevu.id : aktifTC;
                        
                        html += `
                            <div style="background: ${arkaplanRengi}; padding: 15px; border-radius: 8px; border: 1px solid ${borderRengi}; text-align: left;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                                    <strong style="color: ${durumRengi}; font-size: 14px;">${randevu.bolum}</strong>
                                    <span style="font-size: 10px; font-weight: bold; background: ${gectiMi ? '#e2e8f0' : '#dbeafe'}; color: ${durumRengi}; padding: 4px 8px; border-radius: 12px;">${durumMetni}</span>
                                </div>
                                <div style="font-size: 13px; color: #475569; font-weight: bold; margin-bottom: 4px;">${formatliTarih} | Saat: ${randevu.saat}</div>
                                <div style="font-size: 12px; color: #64748b; margin-bottom: 12px;"><i class="fa-solid fa-user-doctor"></i> ${randevu.doktor}</div>
                                <button onclick="randevuIptal('${iptalParametresi}')" style="width: 100%; background: #ef4444; color: white; border: none; padding: 8px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: bold;">${gectiMi ? 'Listeden Temizle' : 'Randevuyu İptal Et'}</button>
                            </div>
                        `;
                    });
                    html += `</div>`;
                    aktifAlan.innerHTML = html;
                } else {
                    aktifAlan.innerHTML = `<p class="empty-state" style="font-size:12px; color:#94a3b8; text-align:center;">Sistemde kayıtlı randevunuz bulunmamaktadır.</p>`;
                }
            } else {
                aktifAlan.innerHTML = `<p class="empty-state" style="font-size:12px; color:#94a3b8; text-align:center;">Sistemde kayıtlı randevunuz bulunmamaktadır.</p>`;
            }
        } catch(e) {
            aktifAlan.innerHTML = `<p class="empty-state" style="font-size:12px; color:#ef4444; text-align:center;">Sunucuya bağlanılamadı.</p>`;
        }
    }
}

window.randevuIptal = async function(iptalId) {
    if(confirm("Bu randevuyu silmek istediğinize emin misiniz?")) {
        try {
            await fetch('http://127.0.0.1:3000/api/randevu/' + iptalId, { method: 'DELETE' });
            randevuYukle();
            bildirimKontrol(); 
        } catch(e) {
            alert('İşlem başarısız. Lütfen sunucuyu kontrol edin.');
        }
    }
}


// TIBBİ GEÇMİŞ / MUAYENE VE TEŞHİS FONKSİYONU
window.muayeneGoster = function(hastane, bolumDr, tarih, teshis, notlar, recete) {
    document.getElementById('mHastane').innerText = hastane;
    document.getElementById('mBolumDr').innerText = bolumDr;
    document.getElementById('mTarih').innerText = tarih;
    document.getElementById('mTeshis').innerText = teshis;
    document.getElementById('mNotlar').innerText = notlar;
    document.getElementById('mRecete').innerText = recete;
    
    document.getElementById('muayeneModal').style.display = 'flex';
}

// GENEL BİLGİ VE UYARI MODALINI AÇAN FONKSİYON
window.bilgiModalAc = function(baslik, icerik, ikonClass = 'fa-circle-info', ikonRenk = '#0284c7') {
    const modal = document.getElementById('bilgiModal');
    if (modal) {
        document.getElementById('bilgiBaslik').innerText = baslik;
        document.getElementById('bilgiIcerik').innerHTML = icerik;

        // Organ bağışı modalından kalan iptal butonu varsa temizle
        const eskiButonlar = modal.querySelectorAll('.bagis-iptal-btn');
        eskiButonlar.forEach(btn => btn.remove());

        const ikon = document.getElementById('bilgiİkon');
        ikon.className = 'fa-solid ' + ikonClass;
        ikon.style.color = ikonRenk;

        modal.style.display = 'flex';
    }
};

// Ekranda boş bir yere tıklayınca menüleri kapatma
window.addEventListener('click', function(event) {
    if (!event.target.closest('.user-menu-btn')) {
        const dropdowns = document.getElementsByClassName("dropdown-menu");
        for (let i = 0; i < dropdowns.length; i++) {
            if (dropdowns[i].classList.contains('show')) dropdowns[i].classList.remove('show');
        }
    }
});

// =========================================
// AKILLI ARAMA ÇUBUĞU (Otomatik Tamamlama Motoru)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const aramaCubugu = document.getElementById('aramaCubugu');
    const searchBoxContainer = document.querySelector('.search-box');

    if (aramaCubugu && searchBoxContainer) {
        const oneriKutusu = document.createElement('div');
        oneriKutusu.id = 'aramaOnerileri';
        oneriKutusu.className = 'arama-onerileri-dropdown';
        searchBoxContainer.appendChild(oneriKutusu);
        searchBoxContainer.style.position = 'relative'; 

        const sayfalar = [
            { ad: 'Randevularım', anahtar: ['r', 'ra', 'ran', 'randevu', 'doktor', 'hastane'], islem: () => { if(typeof randevuModalAc === 'function') randevuModalAc(); } },
            { ad: 'Reçetelerim', anahtar: ['r', 're', 'reç', 'reçete', 'ilaç'], islem: () => { muayeneGoster('E-Reçete Sistemi', 'Tüm İlaçlar', 'Güncel', 'Aktif Reçete', 'Düzenli kullanım önerilir.', '1. Parol 500mg (Günde 2 kez)\n2. İburamin Cold Şurup (Günde 1 kez)'); } },            { ad: 'Radyoloji (Röntgen/MR)', anahtar: ['r', 'ra', 'rad', 'radyoloji', 'röntgen', 'emar'], islem: () => { window.location.href = 'radyoloji.html'; } },
            { ad: 'Tahlillerim', anahtar: ['t', 'ta', 'tah', 'tahlil', 'kan'], islem: () => { window.location.href = 'tahlillerim.html'; } },
            { ad: 'Nöbetçi Eczane', anahtar: ['n', 'nö', 'nöb', 'eczane', 'nöbetçi'], islem: () => { window.location.href = 'nobetcieczane.html'; } },
            { ad: 'Kişi Ekle (Acil Durum)', anahtar: ['k', 'ki', 'kiş', 'kişi', 'ekle', 'acil'], islem: () => { window.location.href = 'kisiekle.html'; } },
            { ad: 'Organ Bağışı', anahtar: ['o', 'or', 'org', 'organ', 'bağış'], islem: () => { window.location.href = 'organbagisi.html'; } },
            { ad: 'Aşı Takvimi', anahtar: ['a', 'aş', 'aşı', 'takvim'], islem: () => { window.location.href = 'asitakvimi.html'; } },
            { ad: 'Ayarlar', anahtar: ['a', 'ay', 'aya', 'ayar', 'profil', 'şifre'], islem: () => { if(typeof ayarlarModalAc === 'function') ayarlarModalAc(); } }
        ];

        aramaCubugu.addEventListener('input', function() {
            const kelime = this.value.toLowerCase().trim();
            oneriKutusu.innerHTML = ''; 

            if (!kelime) {
                oneriKutusu.style.display = 'none';
                return;
            }

            const eslesenler = sayfalar.filter(s => s.ad.toLowerCase().includes(kelime) || s.anahtar.some(a => a.startsWith(kelime)));

            if (eslesenler.length > 0) {
                eslesenler.forEach(eslesme => {
                    const div = document.createElement('div');
                    div.className = 'oneri-oge';
                    div.innerHTML = `<i class="fa-solid fa-magnifying-glass" style="margin-right: 8px; color: #94a3b8;"></i> ${eslesme.ad}`;
                    div.onclick = function() {
                        aramaCubugu.value = ''; 
                        oneriKutusu.style.display = 'none';
                        eslesme.islem(); 
                    };
                    oneriKutusu.appendChild(div);
                });
                oneriKutusu.style.display = 'block';
            } else {
                oneriKutusu.style.display = 'none';
            }
        });

        document.addEventListener('click', function(e) {
            if (!searchBoxContainer.contains(e.target)) {
                oneriKutusu.style.display = 'none';
            }
        });

        aramaCubugu.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const kelime = this.value.toLowerCase().trim();
                if (!kelime) return;
                const eslesenler = sayfalar.filter(s => s.ad.toLowerCase().includes(kelime) || s.anahtar.some(a => a.startsWith(kelime)));
                if (eslesenler.length > 0) {
                    eslesenler[0].islem();
                } else {
                    if (typeof bilgiModalAc === 'function') {
                        bilgiModalAc('Arama Sonucu', `"${this.value}" araması için sisteminizde eşleşen bir kayıt bulunamadı.`, 'fa-magnifying-glass', '#0284c7');
                    }
                }
            }
        });
    }
}); 

// =========================================
// HASTANE ZİYARETLERİ VE SÜRESİ GEÇEN RANDEVULARA OTOMATİK TEŞHİS
// =========================================
const bolumTeshisHavuzu = {
    "Dahiliye": [
        { hastane: "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi", teshis: "Akut Üst Solunum Yolu Enfeksiyonu", notlar: "Boğazda hafif kızarıklık izlendi, bol sıvı ve istirahat önerildi.", recete: "1. Parol 500mg (Günde 2 kez)\n2. Tantum Verde Sprey", durum: "Reçete Yazıldı", renk: "#10b981" },
        { hastane: "Sivas Numune Hastanesi", teshis: "Vitamin D Eksikliği", notlar: "Kan tahlili sonuçlarında D vitamini düşük saptandı, takviye başlandı.", recete: "1. Devit-3 Damla (Haftada 1)", durum: "Tahlil Sonucu Çıktı", renk: "#0284c7" },
        { hastane: "Sivas Numune Hastanesi", teshis: "Gastrit / Mide Hassasiyeti", notlar: "Asitli ve baharatlı gıdalardan uzak durulması önerildi.", recete: "1. Lansor 30mg (Sabah aç)", durum: "Reçete Yazıldı", renk: "#10b981" }
    ],
    "Göz Hastalıkları": [
        { hastane: "Sivas Numune Hastanesi", teshis: "Göz Kuruluğu ve Dijital Yorgunluk", notlar: "Uzun süreli ekran kullanımına bağlı gözyaşı film tabakasında azalma.", recete: "1. Refresh Tears Göz Damlası (Günde 3 kez)", durum: "Reçete Yazıldı", renk: "#10b981" },
        { hastane: "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi", teshis: "Hafif Miyopi İlerlemesi", notlar: "Gözlük cam numarası 0.25 derece güncellendi, 6 ay sonra kontrol.", recete: "Gözlük Reçetesi Düzenlendi", durum: "Raporlu", renk: "#f59e0b" },
        { hastane: "Sivas Numune Hastanesi", teshis: "Alerjik Konjonktivit", notlar: "Mevsimsel polen kaynaklı kızarıklık ve kaşıntı tespit edildi.", recete: "1. Patanol Göz Damlası (Günde 2 kez)", durum: "Reçete Yazıldı", renk: "#10b981" }
    ],
    "Kulak Burun Boğaz": [
        { hastane: "Sivas Numune Hastanesi", teshis: "Akut Sinüzit", notlar: "Sinüslerde dolgunluk mevcut, burun yıkama ve medikal tedavi başlandı.", recete: "1. Otrivine Sprey\n2. Nurofen Cold", durum: "Reçete Yazıldı", renk: "#10b981" },
        { hastane: "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi", teshis: "Alerjik Rinit", notlar: "Mevsimsel burun tıkanıklığı ve hapşırma şikayeti mevcut.", recete: "1. Zyrtec 10mg (Akşam 1)\n2. Nasonex Burun Spreyi", durum: "Reçete Yazıldı", renk: "#10b981" },
        { hastane: "Sivas Numune Hastanesi", teshis: "Akut Farenjit", notlar: "Ilık tuzlu su gargarası ve 3 gün istirahat önerildi.", recete: "1. Majezik Sprey\n2. Pastil", durum: "Raporlu", renk: "#f59e0b" }
    ],
    "Ortopedi": [
        { hastane: "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi", teshis: "Servikal Kas Spazmı (Boyun Tutulması)", notlar: "Masa başı duruş bozukluğuna bağlı gerginlik, egzersiz önerildi.", recete: "1. Muscoril Krem (Günde 2 kez)\n2. Dikloron Jel", durum: "Reçete Yazıldı", renk: "#10b981" },
        { hastane: "Sivas Numune Hastanesi", teshis: "El Bileği Zorlanması (Tendinit)", notlar: "Bilek istirahati ve soğuk kompres uygulaması tavsiye edildi.", recete: "1. Fastjel (Haricen)\n2. El Bilekliği", durum: "Tahlil Sonucu Çıktı", renk: "#0284c7" },
        { hastane: "Sivas Numune Hastanesi", teshis: "Lomber Zorlanma (Hafif Bel Ağrısı)", notlar: "Ağır kaldırmaktan kaçınılması ve bel egzersizleri önerildi.", recete: "1. Etol Fort 400mg (Tok karnına)", durum: "Raporlu", renk: "#f59e0b" }
    ]
};

const sabitOrnekZiyaretler = [
    {
        tarihGun: '15',
        tarihAyYil: 'Ekim 2026',
        tarihFull: '2026-10-15T10:00',
        hastane: 'Sivas Numune Hastanesi',
        bolum: 'Göz Hastalıkları',
        doktor: 'Dr. Ahmet Yılmaz',
        teshis: 'Miyopi ve Astigmatizma',
        notlar: 'Gözlük numaraları güncellendi.',
        recete: '1. Acuvue Oasys Lens',
        durum: 'Reçete Yazıldı',
        renk: '#10b981'
    },
    {
        tarihGun: '02',
        tarihAyYil: 'Eylül 2026',
        tarihFull: '2026-09-02T14:00',
        hastane: 'Sivas Cumhuriyet Üniversitesi Tıp Fakültesi',
        bolum: 'Dahiliye (İç Hastalıkları)',
        doktor: 'Dr. Ayşe Kaya',
        teshis: 'Akut Üst Solunum Yolu Enfeksiyonu',
        notlar: 'Kan tahlili yapıldı.',
        recete: '1. Parol 500mg',
        durum: 'Tahlil Sonucu Çıktı',
        renk: '#0284c7'
    },
    {
        tarihGun: '10',
        tarihAyYil: 'Ağustos 2025',
        tarihFull: '2025-08-10T09:30',
        hastane: 'Sivas Merkez 119 Nolu Aile Hekimliği',
        bolum: 'Aile Hekimliği',
        doktor: 'Dr. Mehmet Demir',
        teshis: 'Rutin Kontrol',
        notlar: 'Sağlık taraması.',
        recete: 'İlaç yazılmadı',
        durum: 'Raporlu',
        renk: '#f59e0b'
    }
];

let gosterilenZiyaretler = [];

// Süresi dolmuş randevuları tarayıp rastgele teşhisle muayene geçmişine kaydeder
async function gecmisRandevulariKontrolEt(aktifTC) {
    const kayitAnahtari = 'tamamlananMuayeneler_' + aktifTC;
    let tamamlananlar = [];
    try {
        tamamlananlar = JSON.parse(localStorage.getItem(kayitAnahtari)) || [];
    } catch (e) {
        tamamlananlar = [];
    }

    try {
        const response = await fetch('http://127.0.0.1:3000/api/randevu/' + aktifTC);
        const data = await response.json();

        if (data.success && data.data) {
            const randevular = Array.isArray(data.data) ? data.data : [data.data];
            const simdi = new Date();
            const aylar = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
            let degisiklikVar = false;

            randevular.forEach(r => {
                const tarihStr = r.tarih.split('T')[0];
                const randevuZamani = new Date(tarihStr + 'T' + r.saat);

                // Randevunun tarihi ve saati geçmişse
                if (simdi >= randevuZamani) {
                    const benzersizId = r.id ? String(r.id) : `${tarihStr}_${r.saat}_${r.bolum}`;
                    const zatenVar = tamamlananlar.some(item => item.randevuId === benzersizId);

                    if (!zatenVar) {
                        const havuz = bolumTeshisHavuzu[r.bolum] || bolumTeshisHavuzu["Dahiliye"];
                        const rastgele = havuz[Math.floor(Math.random() * havuz.length)];
                        const [yil, ay, gun] = tarihStr.split('-');

                        tamamlananlar.unshift({
                            randevuId: benzersizId,
                            tarihGun: gun,
                            tarihAyYil: `${aylar[parseInt(ay, 10) - 1]} ${yil}`,
                            tarihFull: `${tarihStr}T${r.saat}`,
                            hastane: rastgele.hastane,
                            bolum: r.bolum,
                            doktor: r.doktor,
                            teshis: rastgele.teshis,
                            notlar: rastgele.notlar,
                            recete: rastgele.recete,
                            durum: rastgele.durum,
                            renk: rastgele.renk
                        });
                        degisiklikVar = true;
                    }
                }
            });

            if (degisiklikVar) {
                localStorage.setItem(kayitAnahtari, JSON.stringify(tamamlananlar));
            }
        }
    } catch (e) {
        console.log("Geçmiş randevu kontrolü sırasında sunucuya ulaşılamadı.");
    }

    return tamamlananlar;
}

window.muayeneDetayAc = function(index) {
    const z = gosterilenZiyaretler[index];
    if (!z) return;
    muayeneGoster(
        z.hastane,
        `${z.bolum} - ${z.doktor}`,
        `${z.tarihGun} ${z.tarihAyYil}`,
        z.teshis,
        z.notlar,
        z.recete
    );
};

window.ziyaretleriYukle = async function(filtre) {
    const alan = document.getElementById('ziyaretAlani');
    if (!alan) return;

    const filtreSecimi = filtre || (document.getElementById('ziyaretFiltresi') ? document.getElementById('ziyaretFiltresi').value : 'Tümü');
    const aktifTC = localStorage.getItem('aktifKullaniciTC');

    // 1. Süresi geçen randevuları kontrol et ve otomatik teşhis ata
    const gecmisRandevuMuayeneleri = aktifTC ? await gecmisRandevulariKontrolEt(aktifTC) : [];

    // 2. Tüm kayıtları birleştir ve en yeni tarihten eskiye sırala
    let tumZiyaretler = [...gecmisRandevuMuayeneleri, ...sabitOrnekZiyaretler];
    tumZiyaretler.sort((a, b) => new Date(b.tarihFull) - new Date(a.tarihFull));

    // 3. Filtreyi uygula
    if (filtreSecimi === 'Dahiliye') {
        tumZiyaretler = tumZiyaretler.filter(z => z.bolum.includes('Dahiliye'));
    } else if (filtreSecimi === 'Son 6 Ay') {
        const altiAyOnce = new Date();
        altiAyOnce.setMonth(altiAyOnce.getMonth() - 6);
        tumZiyaretler = tumZiyaretler.filter(z => new Date(z.tarihFull) >= altiAyOnce);
    }

    gosterilenZiyaretler = tumZiyaretler;

    if (tumZiyaretler.length === 0) {
        alan.innerHTML = '<p style="padding: 15px; font-size:13px; color:#64748b; background: #f8fafc; border-radius: 8px;">Bu filtreye uygun muayene kaydı bulunamadı.</p>';
        return;
    }

    alan.innerHTML = tumZiyaretler.map((ziyaret, i) => `
        <div class="v-card" onclick="muayeneDetayAc(${i})" style="position: relative;">
            <div class="v-date"><span>${ziyaret.tarihGun}</span>${ziyaret.tarihAyYil}</div>
            <div class="v-info">
                <h4>${ziyaret.hastane}</h4>
                <div class="clinic"><i class="fa-solid fa-stethoscope" style="margin-right: 5px;"></i>${ziyaret.bolum}</div>
                <div class="dr"><i class="fa-solid fa-user-doctor" style="margin-right: 5px;"></i>${ziyaret.doktor}</div>
                <span style="display:inline-block; margin-top:8px; padding:3px 8px; font-size:11px; font-weight:bold; color:white; background:${ziyaret.renk}; border-radius:12px;">
                    ${ziyaret.durum}
                </span>
            </div>
            <div style="margin-left: auto; color: #0a58ca; font-size: 18px;"><i class="fa-solid fa-chevron-right"></i></div>
        </div>
    `).join('');
};

window.ziyaretFiltrele = function(deger) {
    ziyaretleriYukle(deger);
};

// Sayfa açıkken süresi dolan randevu olursa her 30 saniyede bir otomatik yakala
setInterval(() => {
    if (document.getElementById('ziyaretAlani')) {
        ziyaretleriYukle();
        randevuYukle();
        bildirimKontrol();
    }
}, 30000);

// =========================================
// FAVORİLER, BELGELERİM VE TIBBİ GEÇMİŞ ÖZETİ
// =========================================
window.favorileriGoster = function() {
    const html = `
        <div style="text-align: left; display: flex; flex-direction: column; gap: 10px; margin-top: 10px;">
            <div style="background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <strong style="color: #0f172a;"><i class="fa-solid fa-hospital" style="color:#0284c7;"></i> Sivas Cumhuriyet Üni. Tıp Fak.</strong>
                <div style="font-size: 12px; color: #64748b;">Favori Hastane • Dahiliye & Fizik Tedavi</div>
            </div>
            <div style="background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <strong style="color: #0f172a;"><i class="fa-solid fa-user-doctor" style="color:#10b981;"></i> Dr. Ayşe Kaya</strong>
                <div style="font-size: 12px; color: #64748b;">İç Hastalıkları Uzmanı</div>
            </div>
            <div style="background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <strong style="color: #0f172a;"><i class="fa-solid fa-prescription-bottle-medical" style="color:#e63946;"></i> Numune Eczanesi</strong>
                <div style="font-size: 12px; color: #64748b;">Merkez / Sivas • 0346 221 10 20</div>
            </div>
        </div>
    `;
    bilgiModalAc('Favorilerim', html, 'fa-star', '#f59e0b');
};

window.belgeleriGoster = function() {
    const html = `
        <div style="text-align: left; display: flex; flex-direction: column; gap: 10px; margin-top: 10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0;">
                <div>
                    <strong style="font-size:13px; color:#0f172a;">Genel Sağlık Durum Belgesi</strong>
                    <div style="font-size:11px; color:#64748b;">E-İmzalı • 02.09.2026</div>
                </div>
                <a href="durumbelgesi.html" style="background:#0284c7; color:white; padding:5px 10px; border-radius:6px; font-size:11px; text-decoration:none; font-weight:bold;">Aç</a>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0;">
                <div>
                    <strong style="font-size:13px; color:#0f172a;">Hemogram Tahlil Raporu</strong>
                    <div style="font-size:11px; color:#64748b;">PDF • Barkod: 4938275630</div>
                </div>
                <a href="tahlillerim.html" style="background:#ef4444; color:white; padding:5px 10px; border-radius:6px; font-size:11px; text-decoration:none; font-weight:bold;">Gör</a>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0;">
                <div>
                    <strong style="font-size:13px; color:#0f172a;">Ulusal Aşı Kartı</strong>
                    <div style="font-size:11px; color:#64748b;">Güncel • 6 Kayıt</div>
                </div>
                <a href="asitakvimi.html" style="background:#10b981; color:white; padding:5px 10px; border-radius:6px; font-size:11px; text-decoration:none; font-weight:bold;">Aç</a>
            </div>
        </div>
    `;
    bilgiModalAc('Belgelerim', html, 'fa-folder-open', '#0284c7');
};

window.tibbiGecmisGoster = function() {
    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    let profil = {};
    try {
        profil = JSON.parse(localStorage.getItem('profilVerileri_' + aktifTC)) || {};
    } catch (e) {}

    const kanGrubu = profil.kanGrubu || 'Belirtilmedi';
    const hastaliklar = profil.hastaliklar || 'Bilinen kronik hastalık / alerji kaydı yok';
    const sigorta = profil.sigorta || 'SGK';

    const html = `
        <div style="text-align: left; font-size: 13px; color: #334155; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin-top: 10px;">
            <p style="margin-bottom: 8px;"><strong>Kan Grubu:</strong> <span style="color:#dc2626; font-weight:bold;">${kanGrubu}</span></p>
            <p style="margin-bottom: 8px;"><strong>Sigorta:</strong> ${sigorta}</p>
            <p style="margin-bottom: 8px;"><strong>Kronik / Alerji:</strong> ${hastaliklar}</p>
            <hr style="margin: 10px 0; border: 0; border-top: 1px solid #cbd5e1;">
            <p style="margin-bottom: 4px;"><strong>Son Muayeneler:</strong></p>
            <ul style="padding-left: 18px; margin: 0; line-height: 1.6;">
                <li>15.10.2026 – Göz Hastalıkları (Miyopi Kontrolü)</li>
                <li>02.09.2026 – Dahiliye (Rutin Kan Tahlili)</li>
                <li>10.08.2025 – Aile Hekimliği (Sağlık Raporu)</li>
            </ul>
        </div>
    `;
    bilgiModalAc('Tıbbi Geçmiş Özeti', html, 'fa-truck-medical', '#0284c7');
};

// =========================================
// AKTİF BİLDİRİM SİSTEMİ
// =========================================
async function bildirimKontrol() {
    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    const rozet = document.getElementById('bildirimSayisi');
    if (!rozet) return;

    // Her kullanıcı için varsayılan örnek sistem bildirimleri
    const bildirimListesi = [
        { ikon: 'fa-flask', renk: '#0284c7', metin: '<strong>Tahlil Sonucu:</strong> Hemogram & Biyokimya sonuçlarınız onaylandı.' },
        { ikon: 'fa-syringe', renk: '#10b981', metin: '<strong>Aşı Hatırlatması:</strong> Erişkin Tetanoz (Td) pekiştirme aşısı planlı.' }
    ];

    try {
        const response = await fetch('http://127.0.0.1:3000/api/randevu/' + aktifTC);
        const data = await response.json();

        if (data.success && data.data) {
            const randevular = Array.isArray(data.data) ? data.data : [data.data];
            const yaklasanlar = randevular.filter(r => new Date(r.tarih.split('T')[0] + 'T' + r.saat) > new Date());

            if (yaklasanlar.length > 0) {
                bildirimListesi.unshift({
                    ikon: 'fa-calendar-check',
                    renk: '#ef4444',
                    metin: `<strong>Yaklaşan Randevu:</strong> ${yaklasanlar.length} adet aktif muayene randevunuz bulunmaktadır.`
                });
            }
        }
    } catch (e) {
        console.log("Sunucu bildirimleri alınamadı, varsayılan bildirimler gösteriliyor.");
    }

    rozet.innerText = bildirimListesi.length;
    rozet.style.backgroundColor = '#ef4444';

    const html = `
        <div style="text-align: left; display: flex; flex-direction: column; gap: 10px; margin-top: 10px;">
            ${bildirimListesi.map(b => `
                <div style="background: #f8fafc; padding: 10px 12px; border-radius: 8px; border-left: 4px solid ${b.renk}; font-size: 13px; color: #334155;">
                    <i class="fa-solid ${b.ikon}" style="color: ${b.renk}; margin-right: 6px;"></i> ${b.metin}
                </div>
            `).join('')}
        </div>
    `;

    window.bildirimleriGoster = function() {
        bilgiModalAc('Bildirimler (' + bildirimListesi.length + ')', html, 'fa-bell', '#ef4444');
    };
}

document.addEventListener('DOMContentLoaded', bildirimKontrol);

// =========================================
// KAN BAĞIŞI TAKİP MODÜLÜ
// =========================================
window.kanBagisiYap = function() {
    const modal = document.getElementById('kanBagisiModal');
    if (!modal) return;

    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    const sonBagis = localStorage.getItem('kanBagisi_' + aktifTC);
    const toplamBagis = localStorage.getItem('kanBagisiToplam_' + aktifTC) || 0;

    let kanGrubu = "Girilmemiş";
    try {
        const profilVerileri = JSON.parse(localStorage.getItem('profilVerileri_' + aktifTC));
        if (profilVerileri && profilVerileri.kanGrubu) kanGrubu = profilVerileri.kanGrubu;
    } catch (e) {}

    document.getElementById('kanGrubuDetay').innerText = kanGrubu;
    document.getElementById('toplamBagisDetay').innerText = toplamBagis + " Ünite";

    const simdi = new Date();
    const btn = document.getElementById('yeniBagisBtn');
    const bar = document.getElementById('kanIlerlemeBar');
    const kalanMetin = document.getElementById('kalanGunMetin');
    const uygunluk = document.getElementById('uygunlukDetay');

    if (sonBagis) {
        const bagisTarihi = new Date(sonBagis);
        document.getElementById('sonBagisDetay').innerText = bagisTarihi.toLocaleDateString('tr-TR');

        const farkGun = Math.floor((simdi - bagisTarihi) / (1000 * 60 * 60 * 24));
        const kalanGun = Math.max(0, 90 - farkGun);
        const yuzde = Math.min(100, (farkGun / 90) * 100);

        bar.style.width = yuzde + '%';

        if (farkGun < 90) {
            kalanMetin.innerText = `Kalan Süre: ${kalanGun} Gün`;
            bar.style.backgroundColor = '#f59e0b';
            uygunluk.innerText = "Beklemeli";
            uygunluk.style.backgroundColor = "#fef3c7";
            uygunluk.style.color = "#d97706";
            btn.style.opacity = "0.5";
            btn.style.cursor = "not-allowed";
            btn.onclick = function() {
                bilgiModalAc('Süre Dolmadı', `Kan verebilmek için en az 90 gün geçmelidir. Kalan süre: ${kalanGun} gün.`, 'fa-clock-rotate-left', '#f59e0b');
            };
        } else {
            kalanMetin.innerText = `Süre Doldu, Bağış Yapabilirsiniz`;
            bar.style.backgroundColor = '#10b981';
            uygunluk.innerText = "Uygun";
            uygunluk.style.backgroundColor = "#d1fae5";
            uygunluk.style.color = "#059669";
            btn.style.opacity = "1";
            btn.style.cursor = "pointer";
            btn.onclick = kanKaydet;
        }
    } else {
        document.getElementById('sonBagisDetay').innerText = "Kayıt Yok";
        kalanMetin.innerText = "İlk Bağışınızı Yapabilirsiniz";
        bar.style.width = '100%';
        bar.style.backgroundColor = '#10b981';
        uygunluk.innerText = "Uygun";
        uygunluk.style.backgroundColor = "#d1fae5";
        uygunluk.style.color = "#059669";
        btn.style.opacity = "1";
        btn.style.cursor = "pointer";
        btn.onclick = kanKaydet;
    }

    modal.style.display = 'flex';
};

function kanKaydet() {
    if (confirm("Bugün kan bağışı yaptığınızı sisteme kaydetmek istiyor musunuz?")) {
        const aktifTC = localStorage.getItem('aktifKullaniciTC');
        const simdi = new Date();
        let toplam = parseInt(localStorage.getItem('kanBagisiToplam_' + aktifTC) || 0);

        localStorage.setItem('kanBagisi_' + aktifTC, simdi.toISOString());
        localStorage.setItem('kanBagisiToplam_' + aktifTC, toplam + 1);

        const durumEl = document.getElementById('kanBagisiDurum');
        if (durumEl) durumEl.innerText = "Son bağış: Bugün";

        bilgiModalAc('Teşekkürler', 'Kan bağışınız başarıyla kaydedildi. Hayat kurtardığınız için teşekkür ederiz.', 'fa-hand-holding-droplet', '#10b981');
        kanBagisiYap();
    }
}

window.kanBagisiSifirla = function() {
    if (confirm("Tüm kan bağışı geçmişinizi (sayaç ve tarih) silmek istediğinize emin misiniz?")) {
        const aktifTC = localStorage.getItem('aktifKullaniciTC');
        localStorage.removeItem('kanBagisi_' + aktifTC);
        localStorage.removeItem('kanBagisiToplam_' + aktifTC);

        const durumEl = document.getElementById('kanBagisiDurum');
        if (durumEl) durumEl.innerText = "Son bağış: Kayıt yok";

        kanBagisiYap();
        bilgiModalAc('Silindi', 'Kan bağışı geçmişiniz sıfırlandı.', 'fa-trash', '#ef4444');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    const sonBagis = localStorage.getItem('kanBagisi_' + aktifTC);
    const durumEl = document.getElementById('kanBagisiDurum');
    if (durumEl && sonBagis) {
        durumEl.innerText = `Son bağış: ${new Date(sonBagis).toLocaleDateString('tr-TR')}`;
    }
});
// =========================================
// ACİL DURUM KİŞİLERİ (kisiekle.html)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const kisiForm = document.getElementById('kisiEkleForm');
    if (kisiForm) {
        kisileriYukle();

        kisiForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const aktifTC = localStorage.getItem('aktifKullaniciTC');
            if (!aktifTC) {
                alert("Oturum süreniz dolmuş, lütfen tekrar giriş yapın.");
                window.location.href = 'giris.html';
                return;
            }

            const adSoyad = document.getElementById('kAd').value;
            const yakinlik = document.getElementById('kYakinlik').value;
            const telefon = document.getElementById('telefon').value;

            if (telefon.length !== 11 || !telefon.startsWith('0')) {
                alert("Lütfen telefon numarasını '0' ile başlayacak şekilde 11 hane giriniz.");
                return;
            }

            try {
                const response = await fetch('http://127.0.0.1:3000/api/kisi', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tc: aktifTC, adSoyad, yakinlik, telefon })
                });
                const data = await response.json();
                if (data.success) {
                    kisiForm.reset();
                    kisileriYukle();
                } else {
                    alert("Hata: " + data.message);
                }
            } catch (err) {
                alert("Sunucuya bağlanılamadı.");
            }
        });
    }
});

window.kisileriYukle = async function() {
    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    const liste = document.getElementById('kisiListeAlani');
    if (!liste || !aktifTC) return;

    try {
        const response = await fetch('http://127.0.0.1:3000/api/kisi/' + aktifTC);
        const data = await response.json();
        if (data.success && data.data.length > 0) {
            liste.innerHTML = data.data.map(kisi => `
                <tr>
                    <td><strong>${kisi.ad_soyad}</strong></td>
                    <td>${kisi.yakinlik}</td>
                    <td>${kisi.telefon}</td>
                    <td><button onclick="kisiSil(${kisi.id})" style="background:#dc3545; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer; width:auto; margin-top:0;">Sil</button></td>
                </tr>
            `).join('');
        } else {
            liste.innerHTML = '<tr><td colspan="4" style="text-align: center;">Henüz kişi eklenmemiş.</td></tr>';
        }
    } catch (err) {
        liste.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #dc3545;">Veriler çekilemedi.</td></tr>';
    }
};

window.kisiSil = async function(id) {
    if (confirm('Kişiyi silmek istediğinize emin misiniz?')) {
        try {
            await fetch('http://127.0.0.1:3000/api/kisi/' + id, { method: 'DELETE' });
            kisileriYukle();
        } catch (err) {
            alert('Silme işlemi sırasında hata oluştu.');
        }
    }
};
// =========================================
// SIK GÖRÜLEN HASTALIKLAR VE TEDAVİ REHBERİ (10 HASTALIK)
// =========================================
const kucukHastaliklar = [
    {
        ad: "Grip (İnfluenza)",
        ikon: "fa-temperature-high",
        renk: "#dc2626",
        arkaPlan: "#fee2e2",
        ozet: "Bol sıvı tüketimi, yatak istirahati ve ateş kontrolü ile destekleyici bakım.",
        belirtiler: "Yüksek ateş, halsizlik, kas-eklem ağrıları, kuru öksürük ve titreme.",
        tedavi: [
            "Günde en az 2-2.5 litre su, ılık bitki çayları ve tavuk/sebze çorbası tüketin.",
            "Vücudun toparlanması için 3-5 gün dinlenin ve ortamı düzenli havalandırın.",
            "Hekim veya eczacı önerisiyle ateş düşürücü/ağrı kesici destek alınabilir."
        ],
        uyari: "Ateş 3 günden uzun sürerse veya nefes darlığı gelişirse doktora başvurun."
    },
    {
        ad: "Soğuk Algınlığı (Nezle)",
        ikon: "fa-head-side-cough",
        renk: "#0284c7",
        arkaPlan: "#e0f2fe",
        ozet: "Burun tıkanıklığı için tuzlu su spreyi, C vitamini ve ılık içecekler.",
        belirtiler: "Burun akıntısı, hapşırma, burun tıkanıklığı ve hafif boğaz gıcıklanması.",
        tedavi: [
            "İzotonik deniz suyu / serum fizyolojik ile burun temizliği yapın.",
            "Ilık ıhlamur, zencefil-bal karışımı ve C vitamininden zengin meyveler tüketin.",
            "Oda havasını nemli tutun ve uyurken başınızı hafif yüksekte konumlandırın."
        ],
        uyari: "Şikayetler 7-10 gün içinde azalmazsa aile hekiminize danışın."
    },
    {
        ad: "Boğaz Ağrısı (Farenjit)",
        ikon: "fa-lungs-virus",
        renk: "#d97706",
        arkaPlan: "#fef3c7",
        ozet: "Ilık tuzlu su gargarası, pastil desteği ve çok sıcak/soğuktan kaçınma.",
        belirtiler: "Yutkunmada zorluk, boğazda yanma, kuruluk ve ses kısılması.",
        tedavi: [
            "Bir bardak ılık suya yarım çay kaşığı tuz ekleyerek günde 2-3 kez gargara yapın.",
            "Boğazı nemli tutmak için bol ılık su için ve bitkisel pastiller kullanın.",
            "Sigara dumanı, tozlu ortam ve aşırı soğuk içeceklerden uzak durun."
        ],
        uyari: "Bademciklerde beyaz plak veya yüksek ateş varsa antibiyotik değerlendirmesi için hekime gidin."
    },
    {
        ad: "Gerilim Tipi Baş Ağrısı",
        ikon: "fa-brain",
        renk: "#7c3aed",
        arkaPlan: "#ede9fe",
        ozet: "Ekran molası, sessiz ve loş ortamda dinlenme, alın/enseye soğuk kompres.",
        belirtiler: "Alın ve şakaklarda sıkıştırıcı bant tarzı ağrı, ense gerginliği.",
        tedavi: [
            "Bilgisayar ve telefon ekranına en az 20-30 dakika ara verin.",
            "Sessiz, loş bir odada gözlerinizi kapatıp dinlenin; alnınıza serin bez koyun.",
            "Susuzluk baş ağrısını tetiklediği için 1-2 bardak su için ve boyun esnetme hareketleri yapın."
        ],
        uyari: "Ani başlayan, çok şiddetli veya görme bozukluğunun eşlik ettiği ağrılarda acile başvurun."
    },
    {
        ad: "Mide Yanması ve Reflü",
        ikon: "fa-fire-flame-curved",
        renk: "#ea580c",
        arkaPlan: "#ffedd5",
        ozet: "Az ve sık beslenme, yemek sonrası hemen uzanmama, asitli gıdalardan kaçınma.",
        belirtiler: "Göğüs kemiği arkasında yanma, ağza acı-ekşi su gelmesi, şişkinlik.",
        tedavi: [
            "Yemek yedikten sonra en az 2-3 saat boyunca yatay pozisyonda uzanmayın.",
            "Acı, baharatlı, yağlı yiyecekler, kahve ve gazlı içecekleri sınırlandırın.",
            "Gece şikayetleri için yastık başını hafifçe yükseltin ve porsiyonları küçültün."
        ],
        uyari: "Yanma haftada 2 defadan sık tekrarlıyorsa dahiliye/gastroenteroloji muayenesi gerekir."
    },
    {
        ad: "Mevsimsel Alerji",
        ikon: "fa-seedling",
        renk: "#059669",
        arkaPlan: "#d1fae5",
        ozet: "Polen saatlerinde camları kapalı tutma, duş alma ve burun yıkama.",
        belirtiler: "Peş peşe hapşırma, gözlerde sulanma ve kaşıntı, şeffaf burun akıntısı.",
        tedavi: [
            "Polen yoğunluğunun yüksek olduğu sabah saatlerinde dış ortamda uzun kalmayın.",
            "Eve dönünce kıyafetlerinizi değiştirin, yüzünüzü yıkayın veya duş alın.",
            "Hekim önerisiyle antihistaminik tablet veya alerji burun spreyi kullanılabilir."
        ],
        uyari: "Hırıltılı solunum veya nefes darlığı eklenirse mutlaka doktora başvurun."
    },
    {
        ad: "Hafif Kas ve Bel Ağrısı",
        ikon: "fa-person-walking",
        renk: "#2563eb",
        arkaPlan: "#dbeafe",
        ozet: "İlk 24 saat soğuk/sonrasında sıcak kompres, hafif esneme ve doğru duruş.",
        belirtiler: "Uzun süre oturma veya zorlanma sonrası bölgesel sertlik ve sızı.",
        tedavi: [
            "Ani zorlanmalarda ilk gün 15 dakikalık soğuk kompres, sonraki günlerde sıcak uygulama yapın.",
            "Tam yatak istirahati yerine kısa ve hafif yürüyüşlerle kasları gevşetin.",
            "Masa başında çalışırken bel desteği kullanın ve saat başı 5 dakika ayağa kalkın."
        ],
        uyari: "Bacakta uyuşma, karıncalanma veya güç kaybı varsa ortopedi/beyin cerrahisine başvurun."
    },
    {
        ad: "Hafif İshal ve Mide Üşütmesi",
        ikon: "fa-glass-water",
        renk: "#0891b2",
        arkaPlan: "#cffafe",
        ozet: "Sıvı-elektrolit desteği, haşlanmış patates, muz, pirinç lapası ve yoğurt.",
        belirtiler: "Sulu dışkılama, hafif karın krampı, halsizlik ve iştahsızlık.",
        tedavi: [
            "Kaybedilen sıvıyı yerine koymak için sık aralıklarla su, ayran ve maden suyu için.",
            "Haşlanmış patates, pirinç lapası, muz, elma ve tuzlu kraker gibi hafif gıdalar tüketin.",
            "Yağlı yemekler, süt, kafein ve şekerli içeceklerden iyileşene kadar uzak durun."
        ],
        uyari: "2 günden uzun sürerse, yüksek ateş veya yoğun kusma varsa sağlık kuruluşuna başvurun."
    },
    {
        ad: "Göz Yorgunluğu ve Kuruluğu",
        ikon: "fa-eye",
        renk: "#4f46e5",
        arkaPlan: "#e0e7ff",
        ozet: "20-20-20 kuralı, ekran parlaklık ayarı ve suni gözyaşı desteği.",
        belirtiler: "Ekrana bakarken gözde yanma, batma, kızarıklık ve geçici bulanıklık.",
        tedavi: [
            "Her 20 dakikada bir, 20 saniye boyunca en az 6 metre uzağa bakarak gözleri dinlendirin.",
            "Ekrana bakarken göz kırpma sıklığınızı artırın ve ortam ışığını dengeli ayarlayın.",
            "Gerekirse eczacı veya göz hekimi önerisiyle koruyucusuz suni gözyaşı damlası kullanın."
        ],
        uyari: "Gözde şiddetli ağrı, ışık hassasiyeti veya görme kaybı olursa göz hekimine başvurun."
    },
    {
        ad: "Hafif Uykusuzluk ve Stres",
        ikon: "fa-moon",
        renk: "#475569",
        arkaPlan: "#f1f5f9",
        ozet: "Uyku hijyeni, akşam kafeini kesme, ekranı yatmadan 1 saat önce bırakma.",
        belirtiler: "Uykuya dalmakta güçlük, gece sık uyanma ve sabah yorgun uyanma.",
        tedavi: [
            "Her gün aynı saatte yatıp kalkarak biyolojik saatinizi düzene sokun.",
            "Saat 16:00'dan sonra kahve/çay tüketimini azaltın; yatmadan 1 saat önce telefon ekranını kapatın.",
            "Ilık bir duş, papatya/melisa çayı ve 4-7-8 nefes egzersizi ile gevşeyin."
        ],
        uyari: "Uykusuzluk 2 haftadan uzun sürer ve günlük yaşamı etkilerse uzman desteği alın."
    }
];

window.hastalikDetayGoster = function(index) {
    const h = kucukHastaliklar[index];
    if (!h) return;

    const icerikHtml = `
        <div style="text-align: left; font-size: 13px; color: #334155; margin-top: 10px;">
            <div style="background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 10px;">
                <strong style="color: #0f172a;"><i class="fa-solid fa-stethoscope" style="color: ${h.renk};"></i> Yaygın Belirtiler:</strong>
                <p style="margin-top: 4px; line-height: 1.5;">${h.belirtiler}</p>
            </div>
            <div style="background: #f0fdf4; padding: 12px; border-radius: 8px; border: 1px solid #bbf7d0; margin-bottom: 10px;">
                <strong style="color: #166534;"><i class="fa-solid fa-hand-holding-medical"></i> Destekleyici Tedavi ve Bakım:</strong>
                <ul style="padding-left: 18px; margin-top: 6px; line-height: 1.6;">
                    ${h.tedavi.map(madde => `<li>${madde}</li>`).join('')}
                </ul>
            </div>
            <div style="background: #fef2f2; padding: 10px 12px; border-radius: 8px; border-left: 4px solid #dc2626; font-size: 12px; color: #991b1b;">
                <strong><i class="fa-solid fa-triangle-exclamation"></i> Ne Zaman Doktora Gitmeli?</strong><br>${h.uyari}
            </div>
        </div>
    `;

    bilgiModalAc(h.ad, icerikHtml, h.ikon, h.renk);
};

document.addEventListener('DOMContentLoaded', () => {
    const rehberAlani = document.getElementById('hastalikRehberiAlani');
    if (!rehberAlani) return;

    rehberAlani.innerHTML = kucukHastaliklar.map((h, i) => `
        <div class="hastalik-card" onclick="hastalikDetayGoster(${i})">
            <div class="hastalik-ikon" style="background-color: ${h.arkaPlan}; color: ${h.renk};">
                <i class="fa-solid ${h.ikon}"></i>
            </div>
            <div class="hastalik-bilgi">
                <h4>${h.ad}</h4>
                <p>${h.ozet}</p>
                <span class="hastalik-detay-etiket">Tedavi Önerilerini Gör <i class="fa-solid fa-arrow-right"></i></span>
            </div>
        </div>
    `).join('');
});