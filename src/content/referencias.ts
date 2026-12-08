export type RefId =
  | 'alawi2025'
  | 'ancker2017'
  | 'android_batterymanager'
  | 'android_powermanager'
  | 'android_thermal_api'
  | 'aosp_healthinfo'
  | 'aosp_thermal'
  | 'bantock2021'
  | 'bhat2019'
  | 'blazquezgarcia2021'
  | 'bu410'
  | 'bu502'
  | 'chandola2009'
  | 'etgar2023'
  | 'he2017'
  | 'he2020'
  | 'iec2023'
  | 'kay2016'
  | 'kim2021'
  | 'leys2013'
  | 'linux_cpufreq'
  | 'ma2018'
  | 'ntuk2026'
  | 'perfdog_docs'
  | 'perfetto_docs'
  | 'pires2026'
  | 'pu2023'
  | 'sahin2016'
  | 'saito2015'
  | 'severson2019'
  | 'textsdev_throttle'
  | 'ul_3dmark'
  | 'w3c_wcag_color'
  | 'wang2024'
  | 'zinkevich2021';

export interface ReferenciaItem {
  id: RefId;
  citacaoCurta: string;
  autores: string;
  ano: string;
  titulo: string;
  veiculo: string;
  linkLabel: string;
  url: string;
  ressalva?: string;
}

export const REFERENCIAS: ReferenciaItem[] = [
  {
    id: 'alawi2025',
    citacaoCurta: 'Alawi et al., 2025',
    autores: 'Alawi, Ali; Saeed, Ahmed; Sharqawy, Mostafa H.; Al Janaideh, Mohammad',
    ano: '2025',
    titulo: 'A comprehensive review of thermal management challenges and safety considerations in lithium-ion batteries for electric vehicles',
    veiculo: 'Batteries, Basel, v. 11, n. 7, p. 275, jul. 2025',
    linkLabel: 'DOI: 10.3390/batteries11070275',
    url: 'https://doi.org/10.3390/batteries11070275',
  },
  {
    id: 'ancker2017',
    citacaoCurta: 'Ancker et al., 2017',
    autores: 'Ancker, Jessica S.; Edwards, Alison; Nosal, Sarah; Hauser, Diane; Mauer, Elizabeth; Kaushal, Rainu',
    ano: '2017',
    titulo: 'Effects of workload, work complexity, and repeated alerts on alert fatigue in a clinical decision support system',
    veiculo: 'BMC Medical Informatics and Decision Making, v. 17, n. 1, p. 36, abr. 2017',
    linkLabel: 'DOI: 10.1186/s12911-017-0430-8',
    url: 'https://doi.org/10.1186/s12911-017-0430-8',
  },
  {
    id: 'android_batterymanager',
    citacaoCurta: 'Android Developers, 2026a',
    autores: 'Android Developers',
    ano: '2026',
    titulo: 'BatteryManager: Android API Reference',
    veiculo: 'Google. Documentação contínua. Acesso em: 2 dez. 2026',
    linkLabel: 'developer.android.com/.../BatteryManager',
    url: 'https://developer.android.com/reference/android/os/BatteryManager',
  },
  {
    id: 'android_powermanager',
    citacaoCurta: 'Android Developers, 2026b',
    autores: 'Android Developers',
    ano: '2026',
    titulo: 'PowerManager: Android API Reference',
    veiculo: 'Google. Documentação contínua. Acesso em: 29 nov. 2026',
    linkLabel: 'developer.android.com/.../PowerManager',
    url: 'https://developer.android.com/reference/android/os/PowerManager',
  },
  {
    id: 'android_thermal_api',
    citacaoCurta: 'Android Developers, 2026c',
    autores: 'Android Developers',
    ano: '2026',
    titulo: 'Thermal API: Android Dynamic Performance Framework (ADPF)',
    veiculo: 'Google. Documentação contínua. Acesso em: 29 nov. 2026',
    linkLabel: 'developer.android.com/.../adpf/thermal',
    url: 'https://developer.android.com/games/optimize/adpf/thermal',
  },
  {
    id: 'aosp_healthinfo',
    citacaoCurta: 'AOSP, 2026a',
    autores: 'Android Open Source Project',
    ano: '2026',
    titulo: 'HealthInfo.aidl',
    veiculo: 'AOSP. Código-fonte oficial. Acesso em: 2 dez. 2026',
    linkLabel: 'android.googlesource.com/.../HealthInfo.aidl',
    url: 'https://android.googlesource.com/platform/hardware/interfaces/+/refs/heads/main/health/aidl/android/hardware/health/HealthInfo.aidl',
  },
  {
    id: 'aosp_thermal',
    citacaoCurta: 'AOSP, 2026b',
    autores: 'Android Open Source Project',
    ano: '2026',
    titulo: 'Thermal mitigation',
    veiculo: 'Google. Documentação contínua. Acesso em: 29 nov. 2026',
    linkLabel: 'source.android.com/.../thermal-mitigation',
    url: 'https://source.android.com/docs/core/power/thermal-mitigation',
  },
  {
    id: 'bantock2021',
    citacaoCurta: 'Bantock et al., 2021',
    autores: 'Bantock, James R. B.; Al-Hashimi, Bashir M.; Merrett, Geoff V.',
    ano: '2021',
    titulo: 'Mitigating interactive performance degradation from mobile device thermal throttling',
    veiculo: 'IEEE Embedded Systems Letters, v. 13, n. 1, p. 5-8, mar. 2021 (publicado on-line em 2020)',
    linkLabel: 'DOI: 10.1109/LES.2020.2991327',
    url: 'https://doi.org/10.1109/LES.2020.2991327',
  },
  {
    id: 'bhat2019',
    citacaoCurta: 'Bhat et al., 2019',
    autores: 'Bhat, Ganapati; Gumussoy, Suat; Ogras, Umit Y.',
    ano: '2019',
    titulo: 'Power and thermal analysis of commercial mobile platforms: experiments and case studies',
    veiculo: 'Proceedings of the Design, Automation and Test in Europe Conference and Exhibition (DATE), Florença, IEEE, p. 144-149, 2019',
    linkLabel: 'DOI: 10.23919/DATE.2019.8714831',
    url: 'https://doi.org/10.23919/DATE.2019.8714831',
  },
  {
    id: 'blazquezgarcia2021',
    citacaoCurta: 'Blázquez-García et al., 2022',
    autores: 'Blázquez-García, Ane; Conde, Angel; Mori, Usue; Lozano, Jose Antonio',
    ano: '2022',
    titulo: 'A review on outlier/anomaly detection in time series data',
    veiculo: 'ACM Computing Surveys, New York, v. 54, n. 3, p. 1-33, abr. 2022 (Art. 56; publicado on-line em 2021)',
    linkLabel: 'DOI: 10.1145/3444690',
    url: 'https://doi.org/10.1145/3444690',
  },
  {
    id: 'bu410',
    citacaoCurta: 'Battery University, BU-410',
    autores: 'Battery University',
    ano: '2026',
    titulo: 'BU-410: charging at high and low temperatures',
    veiculo: 'Cadex Electronics. Acesso em: 8 dez. 2026',
    linkLabel: 'batteryuniversity.com/.../bu-410',
    url: 'https://batteryuniversity.com/article/bu-410-charging-at-high-and-low-temperatures',
    ressalva: 'Fonte técnica, sem revisão por pares.',
  },
  {
    id: 'bu502',
    citacaoCurta: 'Battery University, BU-502',
    autores: 'Battery University',
    ano: '2026',
    titulo: 'BU-502: discharging at high and low temperatures',
    veiculo: 'Cadex Electronics. Acesso em: 8 dez. 2026',
    linkLabel: 'batteryuniversity.com/.../bu-502',
    url: 'https://batteryuniversity.com/article/bu-502-discharging-at-high-and-low-temperatures',
    ressalva: 'Fonte técnica, sem revisão por pares.',
  },
  {
    id: 'chandola2009',
    citacaoCurta: 'Chandola et al., 2009',
    autores: 'Chandola, Varun; Banerjee, Arindam; Kumar, Vipin',
    ano: '2009',
    titulo: 'Anomaly detection: a survey',
    veiculo: 'ACM Computing Surveys, New York, v. 41, n. 3, p. 1-58, jul. 2009 (Art. 15)',
    linkLabel: 'DOI: 10.1145/1541880.1541882',
    url: 'https://doi.org/10.1145/1541880.1541882',
  },
  {
    id: 'etgar2023',
    citacaoCurta: 'Etgar e Freund, 2023',
    autores: 'Etgar, Ran; Freund, Sarit',
    ano: '2023',
    titulo: 'Setting process control chart limits for rounded-off measurements',
    veiculo: 'Heliyon, London, v. 9, n. 3, p. e13655, mar. 2023',
    linkLabel: 'DOI: 10.1016/j.heliyon.2023.e13655',
    url: 'https://doi.org/10.1016/j.heliyon.2023.e13655',
  },
  {
    id: 'he2017',
    citacaoCurta: 'He et al., 2017',
    autores: 'He, Liang; Kim, Eugene; Shin, Kang G.; Meng, Guozhu; He, Tian',
    ano: '2017',
    titulo: 'Battery state-of-health estimation for mobile devices',
    veiculo: 'Proceedings of the 8th International Conference on Cyber-Physical Systems (ICCPS), New York, ACM, p. 51-60, 2017',
    linkLabel: 'DOI: 10.1145/3055004.3055018',
    url: 'https://doi.org/10.1145/3055004.3055018',
  },
  {
    id: 'he2020',
    citacaoCurta: 'He et al., 2020',
    autores: 'He, Liang; Lee, Youngmoon; Shin, Kang G.',
    ano: '2020',
    titulo: 'Mobile device batteries as thermometers',
    veiculo: 'Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies, New York, v. 4, n. 1, p. 1-21, mar. 2020 (Art. 12)',
    linkLabel: 'DOI: 10.1145/3381015',
    url: 'https://doi.org/10.1145/3381015',
  },
  {
    id: 'iec2023',
    citacaoCurta: 'IEC 62368-1, 2023',
    autores: 'IEC',
    ano: '2023',
    titulo: 'IEC 62368-1: audio/video, information and communication technology equipment: part 1: safety requirements',
    veiculo: '4. ed. Geneva: International Electrotechnical Commission. Acesso em: 30 nov. 2026',
    linkLabel: 'webstore.iec.ch/en/publication/69308',
    url: 'https://webstore.iec.ch/en/publication/69308',
    ressalva: 'Consultada apenas via catálogo oficial, sem extração de parâmetros numéricos.',
  },
  {
    id: 'kay2016',
    citacaoCurta: 'Kay et al., 2016',
    autores: 'Kay, Matthew; Kola, Tara; Hullman, Jessica R.; Munson, Sean A.',
    ano: '2016',
    titulo: 'When (ish) is my bus? User-centered visualizations of uncertainty in everyday, mobile predictive systems',
    veiculo: 'Proceedings of the 2016 CHI Conference on Human Factors in Computing Systems, New York, ACM, p. 5092-5103, 2016',
    linkLabel: 'DOI: 10.1145/2858036.2858558',
    url: 'https://doi.org/10.1145/2858036.2858558',
  },
  {
    id: 'kim2021',
    citacaoCurta: 'Kim et al., 2021',
    autores: 'Kim, Seyeon; Bin, Kyungmin; Ha, Sangtae; Lee, Kyunghan; Chong, Song',
    ano: '2021',
    titulo: 'zTT: learning-based DVFS with zero thermal throttling for mobile devices',
    veiculo: "Proceedings of the 19th Annual International Conference on Mobile Systems, Applications, and Services (MobiSys '21), New York, ACM, p. 41-53, 2021",
    linkLabel: 'DOI: 10.1145/3458864.3468161',
    url: 'https://doi.org/10.1145/3458864.3468161',
  },
  {
    id: 'leys2013',
    citacaoCurta: 'Leys et al., 2013',
    autores: 'Leys, Christophe; Ley, Christophe; Klein, Olivier; Bernard, Philippe; Licata, Laurent',
    ano: '2013',
    titulo: 'Detecting outliers: do not use standard deviation around the mean, use absolute deviation around the median',
    veiculo: 'Journal of Experimental Social Psychology, San Diego, v. 49, n. 4, p. 764-766, jul. 2013',
    linkLabel: 'DOI: 10.1016/j.jesp.2013.03.013',
    url: 'https://doi.org/10.1016/j.jesp.2013.03.013',
  },
  {
    id: 'linux_cpufreq',
    citacaoCurta: 'Linux Kernel, 2026',
    autores: 'Linux Kernel Documentation',
    ano: '2026',
    titulo: 'CPU Performance Scaling',
    veiculo: 'The Linux Kernel Organization. Autoria técnica: Rafael J. Wysocki. Documentação contínua. Acesso em: 29 nov. 2026',
    linkLabel: 'docs.kernel.org/.../cpufreq.html',
    url: 'https://docs.kernel.org/admin-guide/pm/cpufreq.html',
  },
  {
    id: 'ma2018',
    citacaoCurta: 'Ma et al., 2018',
    autores: 'Ma, Shuai; Jiang, Modi; Tao, Peng; Song, Chengyi; Wu, Jianbo; Wang, Jun; Deng, Tao; Shang, Wen',
    ano: '2018',
    titulo: 'Temperature effect and thermal impact in lithium-ion batteries: a review',
    veiculo: 'Progress in Natural Science: Materials International, Beijing, v. 28, n. 6, p. 653-666, dez. 2018',
    linkLabel: 'DOI: 10.1016/j.pnsc.2018.11.002',
    url: 'https://doi.org/10.1016/j.pnsc.2018.11.002',
  },
  {
    id: 'ntuk2026',
    citacaoCurta: 'Ntuk et al., 2026',
    autores: 'Ntuk, Nsisong Ubong; Tafti, Hossein Dehghani; Moghadam, Hamid Amini',
    ano: '2026',
    titulo: 'Battery modeling techniques for state-of-health and remaining useful life estimation: a comparative review',
    veiculo: 'IEEE Access, v. 14, p. 118510-118534, jul. 2026',
    linkLabel: 'DOI: 10.1109/ACCESS.2026.3718700',
    url: 'https://doi.org/10.1109/ACCESS.2026.3718700',
  },
  {
    id: 'perfdog_docs',
    citacaoCurta: 'Tencent WeTest, 2026',
    autores: 'Tencent WeTest',
    ano: '2026',
    titulo: 'PerfDog: user guide',
    veiculo: 'Acesso em: 29 nov. 2026',
    linkLabel: 'wetest.net/.../perfdog',
    url: 'https://www.wetest.net/documents/detail/perfdog/b6yGlWN8',
  },
  {
    id: 'perfetto_docs',
    citacaoCurta: 'Perfetto, 2026',
    autores: 'Perfetto',
    ano: '2026',
    titulo: 'Perfetto tracing docs',
    veiculo: 'Acesso em: 29 nov. 2026',
    linkLabel: 'perfetto.dev/docs',
    url: 'https://perfetto.dev/docs/',
  },
  {
    id: 'pires2026',
    citacaoCurta: 'Pires e Vasconcelos, 2026',
    autores: 'Pires, Luis Miguel; de Vasconcelos, José Braga',
    ano: '2026',
    titulo: 'An interpretable agent-assisted pipeline for statistical anomaly detection in IoT temperature time series',
    veiculo: 'Electronics, Basel, v. 15, n. 9, p. 1840, abr. 2026',
    linkLabel: 'DOI: 10.3390/electronics15091840',
    url: 'https://doi.org/10.3390/electronics15091840',
  },
  {
    id: 'pu2023',
    citacaoCurta: 'Pu e Wu, 2023',
    autores: 'Pu, Henglin; Wu, Xingqi',
    ano: '2023',
    titulo: 'Investigating skin temperature-based overheating in mmWave smartphones: power and thermal models for optimal non-throttling performance',
    veiculo: 'Preprint arXiv:2304.06512v1, 2023. Acesso em: 30 nov. 2026',
    linkLabel: 'DOI: 10.48550/arXiv.2304.06512',
    url: 'https://doi.org/10.48550/arXiv.2304.06512',
  },
  {
    id: 'sahin2016',
    citacaoCurta: 'Sahin e Coskun, 2016',
    autores: 'Sahin, Onur; Coskun, Ayse Kivilcim',
    ano: '2016',
    titulo: 'Providing sustainable performance in thermally constrained mobile devices',
    veiculo: 'Proceedings of the 14th ACM/IEEE Symposium on Embedded Systems for Real-Time Multimedia (ESTIMedia), New York, ACM, p. 72-77, 2016',
    linkLabel: 'DOI: 10.1145/2993452.2994309',
    url: 'https://doi.org/10.1145/2993452.2994309',
  },
  {
    id: 'saito2015',
    citacaoCurta: 'Saito e Rehmsmeier, 2015',
    autores: 'Saito, Takaya; Rehmsmeier, Marc',
    ano: '2015',
    titulo: 'The precision-recall plot is more informative than the ROC plot when evaluating binary classifiers on imbalanced datasets',
    veiculo: 'PLOS ONE, v. 10, n. 3, p. e0118432, 2015',
    linkLabel: 'DOI: 10.1371/journal.pone.0118432',
    url: 'https://doi.org/10.1371/journal.pone.0118432',
  },
  {
    id: 'severson2019',
    citacaoCurta: 'Severson et al., 2019',
    autores: 'Severson, Kristen A.; Attia, Peter M.; Jin, Norman; Perkins, Nicholas; Jiang, Benben; Yang, Zi; Chen, Michael H.; Aykol, Muratahan; Herring, Patrick K.; Fraggedakis, Dimitrios; Bazant, Martin Z.; Harris, Stephen J.; Chueh, William C.; Braatz, Richard D.',
    ano: '2019',
    titulo: 'Data-driven prediction of battery cycle life before capacity degradation',
    veiculo: 'Nature Energy, v. 4, n. 5, p. 383-391, mai. 2019',
    linkLabel: 'DOI: 10.1038/s41560-019-0356-8',
    url: 'https://doi.org/10.1038/s41560-019-0356-8',
  },
  {
    id: 'textsdev_throttle',
    citacaoCurta: 'Texts Dev, 2026',
    autores: 'Texts Dev',
    ano: '2026',
    titulo: 'CPU & GPU Throttling Test',
    veiculo: 'Google Play. Acesso em: 29 nov. 2026',
    linkLabel: 'play.google.com/.../throttlebench',
    url: 'https://play.google.com/store/apps/details?id=com.texts.throttlebench',
  },
  {
    id: 'ul_3dmark',
    citacaoCurta: 'UL Solutions, 2026',
    autores: 'UL Solutions',
    ano: '2026',
    titulo: '3DMark for Android',
    veiculo: 'Acesso em: 29 nov. 2026',
    linkLabel: 'benchmarks.ul.com/3dmark-android',
    url: 'https://benchmarks.ul.com/3dmark-android',
  },
  {
    id: 'w3c_wcag_color',
    citacaoCurta: 'W3C, 2023',
    autores: 'W3C',
    ano: '2023',
    titulo: 'Understanding Success Criterion 1.4.1: use of color',
    veiculo: 'WCAG 2.2. Acesso em: 29 nov. 2026',
    linkLabel: 'w3.org/WAI/WCAG22/.../use-of-color',
    url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html',
  },
  {
    id: 'wang2024',
    citacaoCurta: 'Wang e Xie, 2024',
    autores: 'Wang, Haoyun; Xie, Yao',
    ano: '2024',
    titulo: 'Sequential change-point detection: computation versus statistical performance',
    veiculo: 'WIREs Computational Statistics, Hoboken, v. 16, n. 1, p. e1628, jan. 2024 (publicado on-line em 2023)',
    linkLabel: 'DOI: 10.1002/wics.1628',
    url: 'https://doi.org/10.1002/wics.1628',
  },
  {
    id: 'zinkevich2021',
    citacaoCurta: 'Zinkevich, 2021',
    autores: 'Zinkevich, Martin',
    ano: '2021',
    titulo: 'Rules of machine learning: best practices for ML engineering',
    veiculo: 'Google Developers. Acesso em: 30 nov. 2026',
    linkLabel: 'developers.google.com/.../rules-of-ml',
    url: 'https://developers.google.com/machine-learning/guides/rules-of-ml',
  },
];

export const REFERENCIAS_MAP: Record<RefId, ReferenciaItem> = REFERENCIAS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<RefId, ReferenciaItem>,
);
