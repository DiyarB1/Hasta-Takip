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
    if(organBagisiKutusu) {
        const aktifTC = localStorage.getItem('aktifKullaniciTC');
        const bagisDurumu = localStorage.getItem('organBagisi_' + aktifTC);
        
        if(bagisDurumu === 'onaylandi') {
            organBagisiKutusu.innerHTML = `
                <i class="fa-solid fa-address-card" style="color: #10b981; font-size: 24px; margin-bottom: 12px; padding: 8px; border: 2px solid #10b981; border-radius: 50%;"></i>
                <span style="font-weight: 700; font-size: 16px; color: #10b981; margin-bottom: 5px;">Bağışçısınız</span>
                <span style="font-size: 12px; color: #475569; font-weight: normal; text-align: left; line-height: 1.4;">İnsanlığa yaptığınız katkı için teşekkür ederiz.</span>
            `;
            
            organBagisiKutusu.onclick = function() {
                const modal = document.getElementById('bilgiModal');
                if(modal) {
                    let kayitTarihi = localStorage.getItem('bagisTarihi_' + aktifTC);
                    let kayitSaati = localStorage.getItem('bagisSaati_' + aktifTC);
                    let kayitGunu = localStorage.getItem('bagisGunu_' + aktifTC);
                    
                    let bagislananOrganlar = localStorage.getItem('bagislananOrganlar_' + aktifTC) || 'Tüm Doku ve Organlar';

                    if (!kayitTarihi) {
                        const simdi = new Date();
                        const gunler = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
                        kayitTarihi = simdi.toLocaleDateString('tr-TR');
                        kayitSaati = simdi.toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'});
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
                    
                    const iptalButonu = document.createElement('button');
                    iptalButonu.className = 'update-btn bagis-iptal-btn';
                    iptalButonu.style.backgroundColor = '#ef4444';
                    iptalButonu.style.marginTop = '15px';
                    iptalButonu.innerText = 'Bağışımı İptal Et';
                    iptalButonu.onclick = function() {
                        if(confirm('Organ bağışınızı iptal etmek istediğinize emin misiniz?')) {
                            localStorage.removeItem('organBagisi_' + aktifTC);
                            localStorage.removeItem('bagisTarihi_' + aktifTC);
                            localStorage.removeItem('bagisSaati_' + aktifTC);
                            localStorage.removeItem('bagisGunu_' + aktifTC);
                            localStorage.removeItem('bagislananOrganlar_' + aktifTC);
                            alert('Organ bağışınız sistemden iptal edilmiştir.');
                            window.location.reload(); 
                        }
                    };
                    
                    formAlani.appendChild(iptalButonu);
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
        } catch(e) {
            alert('İşlem başarısız. Lütfen sunucuyu kontrol edin.');
        }
    }
}

// ZİYARETLERİ VERİTABANINDAN ÇEKME (VEYA ÖRNEK KARTLARI GÖSTERME)
window.ziyaretleriYukle = async function() {
    const alan = document.getElementById('ziyaretAlani');
    if(!alan) return;
    
    const aktifTC = localStorage.getItem('aktifKullaniciTC');
    try {
        const response = await fetch('http://127.0.0.1:3000/api/ziyaretler/' + aktifTC);
        const data = await response.json();
        
        if(data.success && data.data.length > 0) {
            let html = '';
            data.data.forEach(z => {
                const tarihParca = z.tarih.split(' ');
                html += `
                <div class="v-card" onclick="muayeneGoster('${z.hastane}', '${z.bolum} - ${z.doktor}', '${z.tarih}', '${z.teshis}', '${z.notlar}', '${z.recete}')">
                    <div class="v-date"><span>${tarihParca[0]}</span> ${tarihParca[1]} ${tarihParca[2]}</div>
                    <div class="v-info">
                        <h4>${z.hastane}</h4>
                        <div class="clinic"><i class="fa-solid fa-stethoscope" style="margin-right: 5px;"></i>${z.bolum}</div>
                        <div class="dr"><i class="fa-solid fa-user-doctor" style="margin-right: 5px;"></i>${z.doktor}</div>
                    </div>
                    <div style="margin-left: auto; color: #0a58ca; font-size: 18px;">
                        <i class="fa-solid fa-chevron-right"></i>
                    </div>
                </div>`;
            });
            alan.innerHTML = html;
        } else {
            ornekKartlariYukle(alan); 
        }
    } catch(e) {
        ornekKartlariYukle(alan); 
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
    if(modal) {
        document.getElementById('bilgiBaslik').innerText = baslik;
        document.getElementById('bilgiIcerik').innerText = icerik;
        
        const ikon = document.getElementById('bilgiİkon');
        ikon.className = 'fa-solid ' + ikonClass;
        ikon.style.color = ikonRenk;
        
        modal.style.display = 'flex';
    }
}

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
            { ad: 'Reçetelerim', anahtar: ['r', 're', 'reç', 'reçete', 'ilaç'], islem: () => { window.location.href = 'recetelerim.html'; } },
            { ad: 'Radyoloji (Röntgen/MR)', anahtar: ['r', 'ra', 'rad', 'radyoloji', 'röntgen', 'emar'], islem: () => { window.location.href = 'radyoloji.html'; } },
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
// HASTANE ZİYARETLERİ VE TIBBİ GEÇMİŞ (Dinamik Kartlar)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const ziyaretAlani = document.getElementById('ziyaretAlani');
    
    if (ziyaretAlani) {
        const gecmisZiyaretler = [
            {
                tarihGun: '15',
                tarihAyYil: 'Ekim 2026',
                tarihFull: '2026-10-15',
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
                tarihFull: '2026-09-02',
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
                tarihFull: '2025-08-10',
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

        window.ornekKartlariYukle = function(alan, filtre = 'Tümü') {
            let filtrelenmis = gecmisZiyaretler;
            
            if(filtre === 'Dahiliye') {
                filtrelenmis = filtrelenmis.filter(z => z.bolum.includes('Dahiliye'));
            } else if (filtre === 'Son 6 Ay') {
                const altiAyOnce = new Date();
                altiAyOnce.setMonth(altiAyOnce.getMonth() - 6);
                filtrelenmis = filtrelenmis.filter(z => new Date(z.tarihFull) >= altiAyOnce);
            }

            let htmlIcerik = '';
            filtrelenmis.forEach(ziyaret => {
                const modalAcmaKodu = `muayeneGoster('${ziyaret.hastane}', '${ziyaret.bolum}', '${ziyaret.tarihGun} ${ziyaret.tarihAyYil}', '${ziyaret.teshis}', '${ziyaret.notlar}', '${ziyaret.recete}')`;
                htmlIcerik += `
                    <div class="v-card" onclick="${modalAcmaKodu}" style="position: relative;">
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
                    </div>`;
            });
            
            alan.innerHTML = htmlIcerik || '<p style="padding: 15px; font-size:13px; color:#64748b; background: #f8fafc; border-radius: 8px;">Bu filtreye uygun muayene kaydı bulunamadı.</p>';
        }

        window.ziyaretFiltrele = function(deger) {
            ornekKartlariYukle(ziyaretAlani, deger);
        };
        
        ornekKartlariYukle(ziyaretAlani);
    }
});