/* Animasi logo Ruang Peta, 15 detik, digambar vektor di <canvas>.
   Pakai di website:  <logo-ruang-peta jeda="30"></logo-ruang-peta>
   Atribut: tema="terang|gelap" (bawaan: mengikuti data-mode halaman), jeda="detik diam sebelum berulang" (bawaan 30), sekali (putar sekali saja) */
(() => {
  'use strict';
  const HURUF = {"terang":{"nama":[{"c":"R","d":"M.5395 0 .3798 .2617H.2109V0H.0668V.6884H.4106C.4926 .6884 .5559 .6708 .6005 .6354 .6451 .6001 .6674 .5494 .6674 .4833 .6674 .4352 .6538 .3936 .6264 .3586 .5991 .3236 .5621 .3006 .5156 .2895L.7016 0H.5395M.5224 .4775C.5224 .5436 .4801 .5766 .3955 .5766H.2109V.3735H.3994C.4397 .3735 .4703 .3826 .4912 .4008 .5120 .4191 .5224 .4446 .5224 .4775Z","m":[50.0,0.0,0.0,-50.0,84.7031,362.0],"x0":84.7,"x1":120.8,"y":362.0},{"c":"U","d":"M.3530-.0097C.2583-.0097 .1857 .0133 .1354 .0596 .0852 .1058 .0600 .1719 .0600 .2579V.6884H.2041V.2691C.2041 .2147 .2170 .1734 .2429 .1452 .2687 .1171 .3068 .1030 .3569 .1030 .4083 .1030 .4479 .1177 .4755 .1472 .5032 .1767 .5170 .2190 .5170 .2740V.6884H.6611V.2653C.6611 .1780 .6341 .1103 .5803 .0623 .5264 .0142 .4506-.0097 .3530-.0097Z","m":[50.0,0.0,0.0,-50.0,120.8031,362.0],"x0":120.8,"x1":156.9,"y":362.0},{"c":"A","d":"M.5532 0 .4921 .1757H.2299L.1689 0H.0249L.2758 .6884H.4458L.6958 0H.5532M.3608 .5823 .3579 .5716C.3546 .5599 .3507 .5465 .3461 .5315 .3416 .5165 .3136 .4341 .2622 .2841H.4599L.3920 .4821 .3710 .5486 .3608 .5823Z","m":[50.0,0.0,0.0,-50.0,156.9031,362.0],"x0":156.9,"x1":193.0,"y":362.0},{"c":"N","d":"M.4858 0 .1860 .5301C.1918 .4786 .1948 .4373 .1948 .4060V0H.0668V.6884H.2314L.5356 .1539C.5297 .2030 .5268 .2478 .5268 .2882V.6884H.6547V0H.4858Z","m":[50.0,0.0,0.0,-50.0,193.0031,362.0],"x0":193.0,"x1":229.1,"y":362.0},{"c":"G","d":"M.3935 .1030C.4309 .1030 .4672 .1084 .5024 .1194 .5375 .1303 .5647 .1443 .5839 .1613V.2568H.4160V.3632H.7158V.1100C.6793 .0725 .6319 .0431 .5734 .0220 .5150 .0008 .4537-.0097 .3896-.0097 .2776-.0097 .1915 .0212 .1313 .0832 .0711 .1452 .0410 .2332 .0410 .3471 .0410 .4604 .0712 .5472 .1318 .6076 .1923 .6680 .2794 .6982 .3930 .6982 .5545 .6982 .6572 .6386 .7011 .5194L.5683 .4794C.5540 .5141 .5315 .5404 .5009 .5582 .4703 .5760 .4344 .5849 .3930 .5849 .3253 .5849 .2739 .5644 .2387 .5234 .2036 .4824 .1860 .4236 .1860 .3471 .1860 .2693 .2041 .2092 .2404 .1667 .2767 .1242 .3277 .1030 .3935 .1030Z","m":[50.0,0.0,0.0,-50.0,229.1031,362.0],"x0":229.1,"x1":268.0,"y":362.0},{"c":"P","d":"M.6328 .4704C.6328 .4261 .6227 .3865 .6025 .3516 .5823 .3168 .5534 .2898 .5158 .2707 .4782 .2517 .4335 .2421 .3818 .2421H.2109V0H.0668V.6884H.3759C.4583 .6884 .5217 .6694 .5661 .6315 .6105 .5935 .6328 .5398 .6328 .4704M.4877 .4680C.4877 .5404 .4451 .5766 .3598 .5766H.2109V.3530H.3637C.4034 .3530 .4340 .3628 .4555 .3826 .4770 .4023 .4877 .4308 .4877 .4680Z","m":[50.0,0.0,0.0,-50.0,281.9031,362.0],"x0":281.9,"x1":315.25,"y":362.0},{"c":"E","d":"M.0668 0V.6884H.6079V.5771H.2109V.4042H.5781V.2929H.2109V.1113H.6279V0H.0668Z","m":[50.0,0.0,0.0,-50.0,315.2531,362.0],"x0":315.25,"x1":348.6,"y":362.0},{"c":"T","d":"M.3774 .5771V0H.2333V.5771H.0112V.6884H.6000V.5771H.3774Z","m":[50.0,0.0,0.0,-50.0,348.6032,362.0],"x0":348.6,"x1":379.15,"y":362.0},{"c":"A","d":"M.5532 0 .4921 .1757H.2299L.1689 0H.0249L.2758 .6884H.4458L.6958 0H.5532M.3608 .5823 .3579 .5716C.3546 .5599 .3507 .5465 .3461 .5315 .3416 .5165 .3136 .4341 .2622 .2841H.4599L.3920 .4821 .3710 .5486 .3608 .5823Z","m":[50.0,0.0,0.0,-50.0,379.1532,362.0],"x0":379.15,"x1":415.25,"y":362.0}],"tag":[{"c":"J","d":"M.4190 .8249V.2330C.4190 .1523 .3968 .0908 .3524 .0484 .3081 .0061 .2446-.0149 .1620-.0149 .1399-.0149 .1183-.0123 .0970-.0069 .0756-.0016 .0576 .0048 .0429 .0124 .0283 .0201 .0151 .0279 .0034 .0359-.0081 .0440-.0166 .0506-.0220 .0559L-.0310 .0639 .0290 .2209C.0683 .1836 .1039 .1649 .1360 .1649 .1646 .1649 .1876 .1744 .2050 .1934 .2223 .2124 .2310 .2416 .2310 .2810V.8249H.4190Z","m":[15.0,0.0,0.0,-15.0,156.4375,399.5],"x0":156.44,"x1":163.47,"y":399.5},{"c":"A","d":"M.4790 .8249 .8119 0H.6100L.5489 .1649H.2350L.1739 0H-.0279L.3049 .8249H.4790M.4850 .3300 .3930 .5700H.3910L.2989 .3300H.4850Z","m":[15.0,0.0,0.0,-15.0,163.4726,399.5],"x0":163.47,"x1":175.23,"y":399.5},{"c":"S","d":"M.3639 .8399C.4086 .8399 .4523 .8334 .4949 .8204 .5376 .8074 .5693 .7946 .5899 .7819L.6199 .7619 .5440 .6119C.5380 .6159 .5296 .6211 .5189 .6274 .5083 .6338 .4883 .6423 .4589 .6529 .4296 .6636 .4023 .6690 .3769 .6690 .3456 .6690 .3215 .6623 .3045 .6490 .2875 .6356 .2790 .6176 .2790 .5950 .2790 .5836 .2830 .5731 .2910 .5634 .2989 .5538 .3126 .5434 .3319 .5325 .3513 .5215 .3683 .5126 .3829 .5059 .3976 .4993 .4203 .4893 .4510 .4759 .5043 .4533 .5498 .4225 .5874 .3834 .6251 .3444 .6439 .3003 .6439 .2510 .6439 .2036 .6354 .1623 .6184 .1269 .6015 .0916 .5781 .0640 .5484 .0440 .5188 .0240 .4859 .0091 .4499-.0004 .4139-.0101 .3749-.0149 .3329-.0149 .2970-.0149 .2616-.0113 .2270-.0039 .1923 .0033 .1633 .0125 .1399 .0234 .1166 .0344 .0956 .0453 .0769 .0559 .0583 .0666 .0446 .0756 .0359 .0829L.0229 .0939 .1170 .2519C.125 .2453 .1359 .2368 .1499 .2265 .1640 .2161 .1888 .2023 .2245 .1849 .2601 .1676 .2916 .1589 .3190 .1589 .3983 .1589 .4380 .1859 .4380 .2400 .4380 .2513 .4351 .2618 .4295 .2714 .4238 .2811 .4138 .2908 .3995 .3004 .3851 .3101 .3725 .3178 .3614 .3235 .3504 .3291 .3324 .3378 .3074 .3495 .2825 .3611 .2640 .3700 .2519 .3760 .2020 .4006 .1633 .4314 .1360 .4684 .1086 .5054 .0950 .5453 .0950 .5879 .0950 .6620 .1223 .7225 .1770 .7695 .2316 .8164 .2940 .8399 .3639 .8399Z","m":[15.0,0.0,0.0,-15.0,175.2326,399.5],"x0":175.23,"x1":185.31,"y":399.5},{"c":"A","d":"M.4790 .8249 .8119 0H.6100L.5489 .1649H.2350L.1739 0H-.0279L.3049 .8249H.4790M.4850 .3300 .3930 .5700H.3910L.2989 .3300H.4850Z","m":[15.0,0.0,0.0,-15.0,185.3127,399.5],"x0":185.31,"x1":197.07,"y":399.5},{"c":"P","d":"M.0599 .8249H.3609C.4449 .8249 .5130 .8033 .5650 .7599 .6170 .7166 .6430 .6536 .6430 .5709 .6430 .4883 .6166 .4235 .5639 .3764 .5113 .3294 .4436 .3059 .3609 .3059H.2480V0H.0599V.8249M.2480 .4559H.3009C.3429 .4559 .3774 .4644 .4044 .4814 .4315 .4984 .4450 .5263 .4450 .5650 .4450 .6043 .4315 .6324 .4044 .6494 .3774 .6664 .3429 .6750 .3009 .6750H.2480V.4559Z","m":[15.0,0.0,0.0,-15.0,201.1678,399.5],"x0":201.17,"x1":211.16,"y":399.5},{"c":"E","d":"M.5319 .8249V.6600H.2480V.4960H.5200V.3309H.2480V.1649H.5319V0H.0599V.8249H.5319Z","m":[15.0,0.0,0.0,-15.0,211.1579,399.5],"x0":211.16,"x1":219.86,"y":399.5},{"c":"M","d":"M.7420 0 .7030 .4889H.6979L.5290 .0050H.4170L.2480 .4889H.2429L.2039 0H.0160L.0899 .8249H.2899L.4730 .3489 .6560 .8249H.8560L.9299 0H.7420Z","m":[15.0,0.0,0.0,-15.0,219.858,399.5],"x0":219.86,"x1":234.05,"y":399.5},{"c":"B","d":"M.0599 .8249H.3159C.3933 .8249 .4550 .8084 .5010 .7754 .5470 .7424 .5700 .6890 .5700 .6150 .5700 .5323 .5356 .4733 .4669 .4380 .5843 .4173 .6430 .3479 .6430 .2299 .6430 .1606 .6190 .1050 .5709 .0630 .5229 .0210 .4569 0 .3730 0H.0599V.8249M.2480 .5019H.2630C.3050 .5019 .3363 .5093 .3569 .5240 .3776 .5386 .3880 .5626 .3880 .5959 .3880 .6519 .3463 .6799 .2630 .6799H.2480V.5019M.2480 .1450H.3070C.3990 .1450 .4450 .1756 .4450 .2369 .4450 .2736 .4335 .3000 .4105 .3159 .3875 .3319 .3530 .3399 .3070 .3399H.2480V.1450Z","m":[15.0,0.0,0.0,-15.0,234.0481,399.5],"x0":234.05,"x1":244.04,"y":399.5},{"c":"U","d":"M.6940 .8249V.2929C.6940 .1916 .6666 .1150 .6119 .0630 .5573 .0110 .4773-.0149 .3719-.0149 .2666-.0149 .1866 .0110 .1320 .0630 .0773 .1150 .0500 .1916 .0500 .2929V.8249H.2380V.3480C.2380 .2813 .2485 .2350 .2695 .2089 .2904 .1829 .3246 .1699 .3719 .1699 .4193 .1699 .4534 .1829 .4744 .2089 .4954 .2350 .5059 .2813 .5059 .3480V.8249H.6940Z","m":[15.0,0.0,0.0,-15.0,244.0381,399.5],"x0":244.04,"x1":255.2,"y":399.5},{"c":"A","d":"M.4790 .8249 .8119 0H.6100L.5489 .1649H.2350L.1739 0H-.0279L.3049 .8249H.4790M.4850 .3300 .3930 .5700H.3910L.2989 .3300H.4850Z","m":[15.0,0.0,0.0,-15.0,255.1982,399.5],"x0":255.2,"x1":266.96,"y":399.5},{"c":"T","d":"M.0079 .6600V.8249H.5879V.6600H.3919V0H.2039V.6600H.0079Z","m":[15.0,0.0,0.0,-15.0,266.9583,399.5],"x0":266.96,"x1":275.9,"y":399.5},{"c":"A","d":"M.4790 .8249 .8119 0H.6100L.5489 .1649H.2350L.1739 0H-.0279L.3049 .8249H.4790M.4850 .3300 .3930 .5700H.3910L.2989 .3300H.4850Z","m":[15.0,0.0,0.0,-15.0,275.8984,399.5],"x0":275.9,"x1":287.66,"y":399.5},{"c":"N","d":"M.2480 .5119V0H.0599V.8249H.2480L.5760 .3130H.5780V.8249H.7660V0H.5780L.25 .5119H.2480Z","m":[15.0,0.0,0.0,-15.0,287.6585,399.5],"x0":287.66,"x1":300.05,"y":399.5},{"c":"P","d":"M.0599 .8249H.3609C.4449 .8249 .5130 .8033 .5650 .7599 .6170 .7166 .6430 .6536 .6430 .5709 .6430 .4883 .6166 .4235 .5639 .3764 .5113 .3294 .4436 .3059 .3609 .3059H.2480V0H.0599V.8249M.2480 .4559H.3009C.3429 .4559 .3774 .4644 .4044 .4814 .4315 .4984 .4450 .5263 .4450 .5650 .4450 .6043 .4315 .6324 .4044 .6494 .3774 .6664 .3429 .6750 .3009 .6750H.2480V.4559Z","m":[15.0,0.0,0.0,-15.0,304.1436,399.5],"x0":304.14,"x1":314.13,"y":399.5},{"c":"E","d":"M.5319 .8249V.6600H.2480V.4960H.5200V.3309H.2480V.1649H.5319V0H.0599V.8249H.5319Z","m":[15.0,0.0,0.0,-15.0,314.1336,399.5],"x0":314.13,"x1":322.83,"y":399.5},{"c":"T","d":"M.0079 .6600V.8249H.5879V.6600H.3919V0H.2039V.6600H.0079Z","m":[15.0,0.0,0.0,-15.0,322.8337,399.5],"x0":322.83,"x1":331.77,"y":399.5},{"c":"A","d":"M.4790 .8249 .8119 0H.6100L.5489 .1649H.2350L.1739 0H-.0279L.3049 .8249H.4790M.4850 .3300 .3930 .5700H.3910L.2989 .3300H.4850Z","m":[15.0,0.0,0.0,-15.0,331.7737,399.5],"x0":331.77,"x1":343.53,"y":399.5}]},"gelap":{"nama":[{"c":"R","d":"M.5395 0 .3798 .2617H.2109V0H.0668V.6884H.4106C.4926 .6884 .5559 .6708 .6005 .6354 .6451 .6001 .6674 .5494 .6674 .4833 .6674 .4352 .6538 .3936 .6264 .3586 .5991 .3236 .5621 .3006 .5156 .2895L.7016 0H.5395M.5224 .4775C.5224 .5436 .4801 .5766 .3955 .5766H.2109V.3735H.3994C.4397 .3735 .4703 .3826 .4912 .4008 .5120 .4191 .5224 .4446 .5224 .4775Z","m":[50.0,0.0,0.0,-50.0,84.7031,362.0],"x0":84.7,"x1":120.8,"y":362.0},{"c":"U","d":"M.3530-.0097C.2583-.0097 .1857 .0133 .1354 .0596 .0852 .1058 .0600 .1719 .0600 .2579V.6884H.2041V.2691C.2041 .2147 .2170 .1734 .2429 .1452 .2687 .1171 .3068 .1030 .3569 .1030 .4083 .1030 .4479 .1177 .4755 .1472 .5032 .1767 .5170 .2190 .5170 .2740V.6884H.6611V.2653C.6611 .1780 .6341 .1103 .5803 .0623 .5264 .0142 .4506-.0097 .3530-.0097Z","m":[50.0,0.0,0.0,-50.0,120.8031,362.0],"x0":120.8,"x1":156.9,"y":362.0},{"c":"A","d":"M.5532 0 .4921 .1757H.2299L.1689 0H.0249L.2758 .6884H.4458L.6958 0H.5532M.3608 .5823 .3579 .5716C.3546 .5599 .3507 .5465 .3461 .5315 .3416 .5165 .3136 .4341 .2622 .2841H.4599L.3920 .4821 .3710 .5486 .3608 .5823Z","m":[50.0,0.0,0.0,-50.0,156.9031,362.0],"x0":156.9,"x1":193.0,"y":362.0},{"c":"N","d":"M.4858 0 .1860 .5301C.1918 .4786 .1948 .4373 .1948 .4060V0H.0668V.6884H.2314L.5356 .1539C.5297 .2030 .5268 .2478 .5268 .2882V.6884H.6547V0H.4858Z","m":[50.0,0.0,0.0,-50.0,193.0031,362.0],"x0":193.0,"x1":229.1,"y":362.0},{"c":"G","d":"M.3935 .1030C.4309 .1030 .4672 .1084 .5024 .1194 .5375 .1303 .5647 .1443 .5839 .1613V.2568H.4160V.3632H.7158V.1100C.6793 .0725 .6319 .0431 .5734 .0220 .5150 .0008 .4537-.0097 .3896-.0097 .2776-.0097 .1915 .0212 .1313 .0832 .0711 .1452 .0410 .2332 .0410 .3471 .0410 .4604 .0712 .5472 .1318 .6076 .1923 .6680 .2794 .6982 .3930 .6982 .5545 .6982 .6572 .6386 .7011 .5194L.5683 .4794C.5540 .5141 .5315 .5404 .5009 .5582 .4703 .5760 .4344 .5849 .3930 .5849 .3253 .5849 .2739 .5644 .2387 .5234 .2036 .4824 .1860 .4236 .1860 .3471 .1860 .2693 .2041 .2092 .2404 .1667 .2767 .1242 .3277 .1030 .3935 .1030Z","m":[50.0,0.0,0.0,-50.0,229.1031,362.0],"x0":229.1,"x1":268.0,"y":362.0},{"c":"P","d":"M.6328 .4704C.6328 .4261 .6227 .3865 .6025 .3516 .5823 .3168 .5534 .2898 .5158 .2707 .4782 .2517 .4335 .2421 .3818 .2421H.2109V0H.0668V.6884H.3759C.4583 .6884 .5217 .6694 .5661 .6315 .6105 .5935 .6328 .5398 .6328 .4704M.4877 .4680C.4877 .5404 .4451 .5766 .3598 .5766H.2109V.3530H.3637C.4034 .3530 .4340 .3628 .4555 .3826 .4770 .4023 .4877 .4308 .4877 .4680Z","m":[50.0,0.0,0.0,-50.0,281.9031,362.0],"x0":281.9,"x1":315.25,"y":362.0},{"c":"E","d":"M.0668 0V.6884H.6079V.5771H.2109V.4042H.5781V.2929H.2109V.1113H.6279V0H.0668Z","m":[50.0,0.0,0.0,-50.0,315.2531,362.0],"x0":315.25,"x1":348.6,"y":362.0},{"c":"T","d":"M.3774 .5771V0H.2333V.5771H.0112V.6884H.6000V.5771H.3774Z","m":[50.0,0.0,0.0,-50.0,348.6032,362.0],"x0":348.6,"x1":379.15,"y":362.0},{"c":"A","d":"M.5532 0 .4921 .1757H.2299L.1689 0H.0249L.2758 .6884H.4458L.6958 0H.5532M.3608 .5823 .3579 .5716C.3546 .5599 .3507 .5465 .3461 .5315 .3416 .5165 .3136 .4341 .2622 .2841H.4599L.3920 .4821 .3710 .5486 .3608 .5823Z","m":[50.0,0.0,0.0,-50.0,379.1532,362.0],"x0":379.15,"x1":415.25,"y":362.0}],"tag":[{"c":"J","d":"M.2231-.0097C.1066-.0097 .0374 .0506 .0156 .1713L.1069 .1865C.1127 .1486 .1259 .1190 .1464 .0977 .1669 .0765 .1927 .0659 .2236 .0659 .2574 .0659 .2841 .0775 .3037 .1008 .3232 .1241 .3330 .1582 .3330 .2032V.6123H.2006V.6884H.4257V.2052C.4257 .1384 .4077 .0859 .3715 .0476 .3354 .0093 .2859-.0097 .2231-.0097Z","m":[15.0,0.0,0.0,-15.0,160.8125,400.5],"x0":160.81,"x1":168.31,"y":400.5},{"c":"A","d":"M.5698 0 .4912 .2016H.1777L.0986 0H.0019L.2827 .6884H.3886L.6650 0H.5698M.3344 .6181 .3300 .6044C.3219 .5774 .3098 .5428 .2939 .5004L.2060 .2744H.4633L.375 .5014C.3658 .5239 .3567 .5493 .3476 .5776L.3344 .6181Z","m":[15.0,0.0,0.0,-15.0,168.3125,400.5],"x0":168.31,"x1":178.32,"y":400.5},{"c":"S","d":"M.6210 .1899C.6210 .1264 .5962 .0773 .5466 .0424 .4969 .0076 .4270-.0097 .3369-.0097 .1692-.0097 .0721 .0485 .0454 .1650L.1357 .1831C.1461 .1417 .1682 .1114 .2021 .0920 .2360 .0726 .2820 .0629 .3403 .0629 .4005 .0629 .4470 .0733 .4797 .0939 .5124 .1146 .5288 .1450 .5288 .1850 .5288 .2075 .5236 .2257 .5134 .2397 .5031 .2537 .4887 .2652 .4702 .2744 .4516 .2835 .4295 .2911 .4038 .2973 .3780 .3035 .3496 .3102 .3183 .3173 .2639 .3294 .2227 .3414 .1945 .3535 .1664 .3655 .1442 .3789 .1279 .3937 .1116 .4086 .0992 .4259 .0905 .4458 .0819 .4656 .0776 .4884 .0776 .5141 .0776 .5730 .1001 .6184 .1452 .6503 .1903 .6822 .2548 .6982 .3388 .6982 .4169 .6982 .4767 .6862 .5180 .6623 .5594 .6384 .5883 .5976 .6049 .5400L.5131 .5239C.5030 .5603 .4838 .5868 .4555 .6032 .4272 .6197 .3880 .6279 .3378 .6279 .2828 .6279 .2408 .6188 .2119 .6005 .1829 .5823 .1684 .5551 .1684 .5190 .1684 .4978 .1740 .4803 .1853 .4665 .1965 .4527 .2127 .4409 .2338 .4313 .2550 .4217 .2972 .4099 .3603 .3959 .3815 .3911 .4025 .3861 .4235 .3811 .4445 .3760 .4646 .3700 .4838 .3630 .5030 .3560 .5210 .3478 .5378 .3383 .5546 .3289 .5691 .3173 .5815 .3037 .5939 .2900 .6035 .2739 .6105 .2553 .6175 .2368 .6210 .2150 .6210 .1899Z","m":[15.0,0.0,0.0,-15.0,178.3175,400.5],"x0":178.32,"x1":188.32,"y":400.5},{"c":"A","d":"M.5698 0 .4912 .2016H.1777L.0986 0H.0019L.2827 .6884H.3886L.6650 0H.5698M.3344 .6181 .3300 .6044C.3219 .5774 .3098 .5428 .2939 .5004L.2060 .2744H.4633L.375 .5014C.3658 .5239 .3567 .5493 .3476 .5776L.3344 .6181Z","m":[15.0,0.0,0.0,-15.0,188.3225,400.5],"x0":188.32,"x1":198.33,"y":400.5},{"c":"P","d":"M.6142 .4812C.6142 .4160 .5930 .3642 .5505 .3257 .5080 .2872 .4503 .2680 .3774 .2680H.1752V0H.0820V.6884H.3715C.4487 .6884 .5084 .6703 .5507 .6342 .5930 .5980 .6142 .5470 .6142 .4812M.5205 .4802C.5205 .5692 .4671 .6137 .3603 .6137H.1752V.3417H.3642C.4684 .3417 .5205 .3879 .5205 .4802Z","m":[15.0,0.0,0.0,-15.0,202.4975,400.5],"x0":202.5,"x1":212.5,"y":400.5},{"c":"E","d":"M.0820 0V.6884H.6040V.6123H.1752V.3916H.5747V.3164H.1752V.0761H.6240V0H.0820Z","m":[15.0,0.0,0.0,-15.0,212.5025,400.5],"x0":212.5,"x1":222.51,"y":400.5},{"c":"M","d":"M.6669 0V.4593C.6669 .5101 .6684 .5590 .6713 .6059 .6554 .5476 .6411 .5020 .6284 .4691L.4506 0H.3852L.2050 .4691 .1777 .5522 .1616 .6059 .1630 .5517 .1650 .4593V0H.0820V.6884H.2045L.3876 .2110C.3942 .1918 .4004 .1711 .4064 .1492 .4125 .1272 .4165 .1113 .4184 .1015 .4210 .1145 .4265 .1343 .4348 .1609 .4431 .1874 .4487 .2041 .4516 .2110L.6313 .6884H.7509V0H.6669Z","m":[15.0,0.0,0.0,-15.0,222.5075,400.5],"x0":222.51,"x1":235.0,"y":400.5},{"c":"B","d":"M.6142 .1938C.6142 .1326 .5919 .0850 .5473 .0510 .5027 .0170 .4407 0 .3613 0H.0820V.6884H.3320C.4934 .6884 .5742 .6327 .5742 .5212 .5742 .4804 .5628 .4462 .5400 .4185 .5172 .3908 .4850 .3722 .4433 .3627 .4980 .3562 .5402 .3379 .5698 .3078 .5994 .2777 .6142 .2397 .6142 .1938M.4804 .5100C.4804 .5472 .4677 .5738 .4423 .5897 .4169 .6057 .3802 .6137 .3320 .6137H.1752V.3955H.3320C.3818 .3955 .4190 .4048 .4436 .4236 .4681 .4424 .4804 .4711 .4804 .5100M.5200 .2011C.5200 .2822 .4630 .3227 .3491 .3227H.1752V.0747H.3564C.4134 .0747 .4549 .0852 .4809 .1064 .5069 .1276 .5200 .1591 .5200 .2011Z","m":[15.0,0.0,0.0,-15.0,235.0025,400.5],"x0":235.0,"x1":245.01,"y":400.5},{"c":"U","d":"M.3569-.0097C.3006-.0097 .2514 .0004 .2094 .0210 .1674 .0415 .1349 .0713 .1118 .1104 .0887 .1495 .0771 .1961 .0771 .2501V.6884H.1704V.2579C.1704 .1950 .1863 .1473 .2182 .1147 .2501 .0822 .2962 .0659 .3564 .0659 .4182 .0659 .4663 .0827 .5007 .1164 .5350 .1502 .5522 .1994 .5522 .2643V.6884H.6450V.2589C.6450 .2032 .6332 .1552 .6096 .1148 .5860 .0744 .5526 .0435 .5095 .0222 .4663 .0009 .4155-.0097 .3569-.0097Z","m":[15.0,0.0,0.0,-15.0,245.0075,400.5],"x0":245.01,"x1":255.84,"y":400.5},{"c":"A","d":"M.5698 0 .4912 .2016H.1777L.0986 0H.0019L.2827 .6884H.3886L.6650 0H.5698M.3344 .6181 .3300 .6044C.3219 .5774 .3098 .5428 .2939 .5004L.2060 .2744H.4633L.375 .5014C.3658 .5239 .3567 .5493 .3476 .5776L.3344 .6181Z","m":[15.0,0.0,0.0,-15.0,255.8375,400.5],"x0":255.84,"x1":265.84,"y":400.5},{"c":"T","d":"M.3515 .6123V0H.2587V.6123H.0224V.6884H.5878V.6123H.3515Z","m":[15.0,0.0,0.0,-15.0,265.8425,400.5],"x0":265.84,"x1":275.01,"y":400.5},{"c":"A","d":"M.5698 0 .4912 .2016H.1777L.0986 0H.0019L.2827 .6884H.3886L.6650 0H.5698M.3344 .6181 .3300 .6044C.3219 .5774 .3098 .5428 .2939 .5004L.2060 .2744H.4633L.375 .5014C.3658 .5239 .3567 .5493 .3476 .5776L.3344 .6181Z","m":[15.0,0.0,0.0,-15.0,275.0075,400.5],"x0":275.01,"x1":285.01,"y":400.5},{"c":"N","d":"M.5283 0 .1601 .5864 .1625 .5390 .1650 .4574V0H.0820V.6884H.1904L.5625 .0981C.5585 .1619 .5566 .2082 .5566 .2369V.6884H.6406V0H.5283Z","m":[15.0,0.0,0.0,-15.0,285.0125,400.5],"x0":285.01,"x1":295.84,"y":400.5},{"c":"P","d":"M.6142 .4812C.6142 .4160 .5930 .3642 .5505 .3257 .5080 .2872 .4503 .2680 .3774 .2680H.1752V0H.0820V.6884H.3715C.4487 .6884 .5084 .6703 .5507 .6342 .5930 .5980 .6142 .5470 .6142 .4812M.5205 .4802C.5205 .5692 .4671 .6137 .3603 .6137H.1752V.3417H.3642C.4684 .3417 .5205 .3879 .5205 .4802Z","m":[15.0,0.0,0.0,-15.0,300.0125,400.5],"x0":300.01,"x1":310.02,"y":400.5},{"c":"E","d":"M.0820 0V.6884H.6040V.6123H.1752V.3916H.5747V.3164H.1752V.0761H.6240V0H.0820Z","m":[15.0,0.0,0.0,-15.0,310.0175,400.5],"x0":310.02,"x1":320.02,"y":400.5},{"c":"T","d":"M.3515 .6123V0H.2587V.6123H.0224V.6884H.5878V.6123H.3515Z","m":[15.0,0.0,0.0,-15.0,320.0225,400.5],"x0":320.02,"x1":329.19,"y":400.5},{"c":"A","d":"M.5698 0 .4912 .2016H.1777L.0986 0H.0019L.2827 .6884H.3886L.6650 0H.5698M.3344 .6181 .3300 .6044C.3219 .5774 .3098 .5428 .2939 .5004L.2060 .2744H.4633L.375 .5014C.3658 .5239 .3567 .5493 .3476 .5776L.3344 .6181Z","m":[15.0,0.0,0.0,-15.0,329.1876,400.5],"x0":329.19,"x1":339.19,"y":400.5}]}};
  const DUR = 15;
  /* ---------- gerak ---------- */
  const cl = (x) => Math.min(1, Math.max(0, x)), pr = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), out = (x) => 1 - Math.pow(1 - x, 4), masuk = (x) => x * x * x;
  const balik = (x, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  const pegas = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x) * (1 - x));
  const pantul = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
  let acak = 11; const rnd = () => (acak = (acak * 16807) % 2147483647) / 2147483647;
  /* ---------- bentuk logo (bidang 500 x 500 seperti di Canva) ---------- */
  const SX = 171.6, SY = 95, K = 1.4, X = (x) => SX + x * K, Y = (y) => SY + y * K;
  const poli = (p, pts) => { pts.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); p.closePath(); return p; };
  const LUAR = 'M0 0 H64 A44 44 0 0 1 78 85 L112 136 H81 L50 90 H28 V136 H0 Z';
  const RUMAH = { x: X(34), y: Y(114), s: 28 }, RC = { x: X(44), y: Y(124) }, TANAH = Y(134);
  const T1 = [X(34), Y(96), 14 * K, 12 * K], T2 = [X(58), Y(122), 9 * K, 12 * K], SC = { x: X(56), y: Y(68) };
  const TEMA = { terang: { tinta: '#1A1A1A', abu: '#7A7A7A', latar: '#FFFFFF' }, gelap: { tinta: '#FFFFFF', abu: '#9A9A9A', latar: '#141414' } };
  const OR = '#E8772E', EMAS = '#F6B95A';
  let siap = null;
  const siapkan = () => {
    if (siap) return siap;
    const h = (a) => a.map((g) => { const p = new Path2D(); p.addPath(new Path2D(g.d), new DOMMatrix(g.m)); return { ...g, p, cx: (g.x0 + g.x1) / 2 }; });
    const luar = new Path2D(); luar.addPath(new Path2D(LUAR), new DOMMatrix([K, 0, 0, K, SX, SY]));
    /* denah: bangunan di sekitar rumah, dilihat dari atas */
    const denah = [], jalanX = [-196, -118, -34, 52, 128, 214], jalanY = [-150, -78, -26, 40, 104, 168];
    for (let i = -1; i < 6; i++) for (let j = -1; j < 6; j++) {
      const x0 = (i < 0 ? -430 : jalanX[i]) + 6, x1 = (i > 4 ? 430 : jalanX[i + 1]) - 6, y0 = (j < 0 ? -400 : jalanY[j]) + 6, y1 = (j > 4 ? 400 : jalanY[j + 1]) - 6;
      let x = x0; while (x < x1 - 9) { const w = Math.min(x1 - x, 14 + rnd() * 18); let y = y0; while (y < y1 - 9) { const t = Math.min(y1 - y, 13 + rnd() * 18); if (rnd() < .86 && !(x < 24 && x + w > -24 && y < 24 && y + t > -24)) denah.push([x, y, w - 4, t - 4, Math.hypot(x + w / 2, y + t / 2), rnd()]); y += t; } x += w; }
    }
    const kilau = Array.from({ length: 34 }, (_, i) => ({ a: rnd() * 6.283, r: .8 + rnd() * .5, t: rnd(), s: 2 + rnd() * 4.5 }));
    const debu = Array.from({ length: 90 }, () => ({ a: rnd() * 6.283, r: rnd(), s: .7 + rnd() * 1.6, w: .5 + rnd(), e: rnd() < .55 }));
    return (siap = { terang: { nama: h(HURUF.terang.nama), tag: h(HURUF.terang.tag) }, gelap: { nama: h(HURUF.gelap.nama), tag: h(HURUF.gelap.tag) }, luar, denah, jalanX, jalanY, kilau, debu });
  };

  /* gambar satu saat t (detik). opsi: tema, latar (true = isi latar), penuh (true = warna membanjiri seluruh layar), kotak [lebar, tinggi] bidang logo,
     susunan { nama, tag, f, ty, skala, fokus, warna } = tulisan diletakkan bebas, misalnya mendatar di samping simbol (dipakai di header) */
  function gambar(c, w, h, t, o = {}) {
    const D = siapkan(), u0 = o.susunan, tm = { ...(TEMA[o.tema] || TEMA.terang), ...(u0 && u0.warna) }, gelap = o.tema === 'gelap', H = u0 || D[gelap ? 'gelap' : 'terang'], ft = u0 ? u0.f : 1, pusat = u0 ? u0.fokus : [250, 250];
    const huruf = (g) => { if (g.p) c.fill(g.p); else { c.font = g.font; c.fillText(g.c, g.x0, g.y); } };
    const kt = o.kotak || [500, 500], S = u0 ? u0.skala : Math.min(w / kt[0], h / kt[1]);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.shadowColor = 'transparent'; c.clearRect(0, 0, w, h);
    if (o.latar) { c.fillStyle = tm.latar; c.fillRect(0, 0, w, h); }
    /* kamera: dekat ke rumah, mundur ke simbol, mundur ke logo utuh */
    const k1 = io(pr(t, 4.4, 5.9)), k2 = io(pr(t, 7.9, 9)), dorong = Math.sin(Math.PI * pr(t, 11.9, 14.6));
    let z = mix(mix(3.1, 1.75, k1), 1, k2) * (1 + .025 * dorong * dorong);
    let fx = mix(mix(RC.x, SC.x, k1), pusat[0], k2), fy = mix(mix(RC.y - 6, SC.y, k1), pusat[1], k2);
    const Z = S * z, kam = () => c.setTransform(Z, 0, 0, Z, w / 2 - fx * Z, h / 2 - fy * Z); kam();
    /* bayangan lembut: kepingan tampak timbul selama perakitan, lalu rata menjadi logo asli */
    const timbul = 1 - io(pr(t, 13, 14.2));
    const bayang = (e) => { if (gelap) return; e *= timbul; c.shadowColor = e > .01 ? `rgba(24,28,34,${.30 * Math.min(1, e)})` : 'transparent'; c.shadowBlur = 7 * Z * e; c.shadowOffsetX = 2.2 * Z * e; c.shadowOffsetY = 4 * Z * e; };
    const polos = () => { c.shadowColor = 'transparent'; };
    const kotak = (x, y, b, g, sx = 1, sy = 1, rot = 0, ox = .5, oy = 1) => { c.save(); c.translate(x + b * ox, y + g * oy); c.rotate(rot); c.scale(sx, sy); c.fillRect(-b * ox, -g * oy, b, g); c.restore(); };
    const s = RUMAH.s;

    /* ---- A. rumah menggelinding masuk, lalu melompat ---- */
    if (t < 2.6) {
      c.fillStyle = OR;
      if (t < 1.75) {
        const N = Math.max(7, Math.ceil(w / 2 / Z / s) + 1), p = N * (1 - Math.pow(1 - pr(t, .1, 1.75), 1.9)), k = Math.min(N - 1e-6, p), i = Math.floor(k), f = k - i, a = Math.pow(f, 1.35) * Math.PI / 2, x = RUMAH.x - (N - i) * s;
        if (t > .1) { bayang(.8); c.save(); c.translate(x + s, TANAH); c.rotate(a); c.fillRect(-s, -s, s, s); c.restore(); }
      } else {
        const g = pr(t, 1.75, 1.95), u = pr(t, 1.95, 2.42), n = pr(t, 2.42, 2.6);
        const tk = Math.sin(Math.PI * g) * .3 + (u >= 1 ? Math.sin(Math.PI * n) * .22 : 0), naik = u > 0 && u < 1 ? 4 * u * (1 - u) * 26 : 0, tarik = naik ? .12 * Math.cos(Math.PI * u) ** 2 : 0;
        bayang(.8 + naik / 30);
        c.save(); c.translate(RC.x, TANAH - naik); c.scale(1 + tk - tarik, 1 - tk + tarik); c.translate(0, -s / 2); c.rotate(u > 0 && u < 1 ? io(u) * Math.PI : 0); c.fillRect(-s / 2, -s / 2, s, s); c.restore();
      }
      polos();
    }

    /* ---- B. warna rumah membanjiri layar menjadi peta denah, lalu mengecil kembali menjadi rumah ---- */
    if (t >= 2.6 && t < 5) {
      const besar = o.penuh ? Math.hypot(w, h) / 2 / Z + 30 : Math.min(w, h) * .425 / Z;
      const b = t < 4 ? mix(s / 2, besar, out(pr(t, 2.6, 3.25))) : mix(besar, s / 2, io(pr(t, 4.05, 4.95))), sudut = o.penuh ? 0 : cl((b - s / 2) / (besar - s / 2)) * besar * .16;
      c.save(); c.beginPath(); c.roundRect(RC.x - b, RC.y - b, 2 * b, 2 * b, sudut); bayang(.5); c.fillStyle = OR; c.fill(); polos(); c.clip();
      const m = mix(.55, .4, pr(t, 2.6, 4.9)) * (b < besar * .999 && t > 4 ? mix(.35, 1, (b - s / 2) / (besar - s / 2)) : 1);
      c.translate(RC.x, RC.y); c.scale(m, m);
      const jl = out(pr(t, 2.85, 3.7)); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'butt';
      D.jalanX.forEach((x, i) => { c.lineWidth = i === 2 ? 9 : 5; const g = 420 * jl, d = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(x, -420 * d); c.lineTo(x, (-420 + 2 * g) * d); c.stroke(); });
      D.jalanY.forEach((y, i) => { c.lineWidth = i === 3 ? 9 : 5; const g = 420 * jl, d = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(-420 * d, y); c.lineTo((-420 + 2 * g) * d, y); c.stroke(); });
      for (const [x, y, bw, bh, r, a] of D.denah) { const e = balik(pr(t, 3.0 + r / 620, 3.35 + r / 620)); if (e <= 0) continue; c.fillStyle = a < .5 ? 'rgba(255,255,255,.34)' : a < .8 ? 'rgba(255,255,255,.22)' : 'rgba(26,26,26,.30)'; c.save(); c.translate(x + bw / 2, y + bh / 2); c.scale(e, e); c.fillRect(-bw / 2, -bh / 2, bw, bh); c.restore(); }
      const rm = pegas(pr(t, 3.3, 4)) * (1 - pr(t, 4.35, 4.7)); if (rm > 0) { c.fillStyle = '#fff'; c.fillRect(-20 * rm, -20 * rm, 40 * rm, 40 * rm); c.fillStyle = '#1A1A1A'; const q = 9 * rm; c.beginPath(); c.arc(0, -3 * rm, q, Math.PI * .85, Math.PI * .15); c.lineTo(0, 14 * rm); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -3 * rm, 3.4 * rm, 0, 7); c.fill(); }
      for (const a of [3.45, 3.75]) { const q = pr(t, a, a + .9); if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,255,255,${.9 * (1 - q)})`; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 24 + 130 * out(q), 0, 7); c.stroke(); } }
      c.restore(); kam();
    }

    /* ---- D. huruf R tersusun dari tiga keping: tiang, lengkung, kaki ---- */
    if (t > 5.2) {
      const s1 = balik(pr(t, 7, 7.75), 1.5), s2 = balik(pr(t, 7.3, 8.05), 1.5), B = 76, tl = [Y(0), Y(136)];
      const gunung = [[82, 76], [68, B - 36 * s2], [58, B - 22 * Math.min(s1, s2)], [46, B - 48 * s1], [28, 76]];
      const isi = new Path2D(D.luar); if (s1 > 0 || s2 > 0) poli(isi, gunung);
      c.fillStyle = tm.tinta;
      if (t >= 7) { bayang(io(pr(t, 7, 7.6))); c.fill(isi, 'evenodd'); polos(); }
      else {
        const e1 = balik(pr(t, 5.2, 5.95), 1.2), e2 = io(pr(t, 5.75, 6.55)), e3 = balik(pr(t, 6.35, 7), 1.3);
        const sisa = Math.max(h, w) / Z;
        bayang(1 - pr(t, 5.8, 6.4)); c.save(); c.translate(0, (1 - e1) * (sisa * .75)); c.fillRect(X(0), tl[0], 28 * K, tl[1] - tl[0]); c.restore(); polos();
        if (e2 > 0) { c.save(); c.beginPath(); c.moveTo(X(25), Y(90)); c.arc(X(25), Y(90), 260, -Math.PI / 2, -Math.PI / 2 + Math.PI / 2 * e2); c.closePath(); c.clip(); c.fill(isi, 'evenodd'); c.restore(); }
        if (e3 > 0) { const g = 1 - e3; c.save(); c.translate(34 * K * 3 * g, 51 * K * 3 * g); c.beginPath(); c.rect(X(49.5), Y(89), 70 * K, 48 * K); c.clip(); c.fill(isi, 'evenodd'); c.restore(); }
      }
      /* ---- E. gunung naik, sisi teduhnya terbuka ---- */
      const n1 = io(pr(t, 7.5, 8.2)), n2 = io(pr(t, 7.75, 8.4)); c.fillStyle = tm.abu;
      if (n1 > 0) c.fill(poli(new Path2D(), [[46, B - 48 * s1], [58, B - 22 * Math.min(s1, s2)], [64, 76], [64 - 14 * n1, 76]]));
      if (n2 > 0) c.fill(poli(new Path2D(), [[68, B - 36 * s2], [82, 76], [82 - 11 * n2, 76]]));
    }

    /* ---- C. dua bangunan tetangga jatuh memantul; rumah berdenyut ---- */
    c.fillStyle = tm.abu;
    [[T1, 4.75], [T2, 5]].forEach(([q, a]) => { const p = pr(t, a, a + .8); if (p > 0) { const e = pantul(p), g = p < .36 ? 0 : Math.sin(Math.PI * pr(p, .36, .55)) * .22; bayang(.7 + (1 - e)); kotak(q[0], q[1] - (1 - e) * 190, q[2], q[3], 1 + g, 1 - g); } });
    if (t >= 4.95) { const d = 1 + .16 * Math.sin(Math.PI * pr(t, 8.42, 8.62)) + .14 * Math.sin(Math.PI * pr(t, 13.1, 13.5)); bayang(.7); c.fillStyle = OR; kotak(RUMAH.x, RUMAH.y, s, s, d, t < 9 ? 2 - d : d, 0, .5, t < 9 ? 1 : .5); }
    polos();

    /* ---- F. kotak kecil melompat dari rumah; tiap huruf yang dipijaknya tumbuh ---- */
    const L = H.nama, dasar = L[0].y, T0 = 9.05, dt = .2, tiba = (i) => T0 + dt * i;
    c.fillStyle = tm.tinta;
    L.forEach((g, i) => { const p = pr(t, tiba(i), tiba(i) + .75); if (p <= 0) return; const e = pegas(p); bayang(.45); c.save(); c.translate(g.cx, dasar); c.scale(mix(1.25, 1, Math.min(1, e)) , Math.max(.001, e)); c.translate(-g.cx, -dasar); huruf(g); c.restore(); });
    polos();
    const G = H.tag, ada = G.length > 0, ty = u0 ? u0.ty : G[0].y - 5.2, kanan = (ada ? G[G.length - 1].x1 : L[8].x1) + 9 * ft, kiri = ada ? G[0].x0 - 9 * ft : 0, akhir = tiba(8);
    if (t > 8.55 && t < (ada ? 12.05 : 11.05)) {
      let px, py, rot = 0, q = 7.5 * ft;
      const lompat = (ax, ay, bx, by, u, tinggi) => { px = mix(ax, bx, u); py = mix(ay, by, u) - 4 * u * (1 - u) * tinggi * ft; };
      if (t < T0) { const u = pr(t, 8.55, T0); lompat(RC.x, RUMAH.y, L[0].cx, dasar - 4, u, 60); rot = u * Math.PI * 1.5; }
      else if (t < akhir) { const i = Math.floor((t - T0) / dt + 1e-6), u = pr(t, tiba(i), tiba(i + 1)); lompat(L[i].cx, dasar - 4, L[i + 1].cx, dasar - 4, u, 62); rot = u * Math.PI / 2; }
      else if (t < 11.05) { const u = pr(t, akhir, 11.05); lompat(L[8].cx, dasar - 4, kanan, ty, u, 66); rot = u * Math.PI; if (!ada) q *= 1 - u; }
      else { px = mix(kanan, kiri, io(pr(t, 11.05, 11.8))); py = ty; rot = -Math.PI * 3 * io(pr(t, 11.05, 11.8)); q *= 1 - pr(t, 11.8, 12); }
      bayang(.5); c.save(); c.translate(px, py); c.rotate(rot); c.fillStyle = OR; c.fillRect(-q / 2, -q / 2, q, q); c.restore(); polos();
    }
    /* ---- G. tagline terbuka di belakang kotak yang menggelinding balik ---- */
    if (ada && t > 11.05) { const x = mix(kanan, kiri, io(pr(t, 11.05, 11.8))); c.fillStyle = OR; G.forEach((g) => { const e = balik(pr((g.x1 + 4 - x) / (46 * ft), 0, 1)); if (g.x0 + 2 * ft < x || e <= 0) return; c.save(); c.translate(0, (1 - e) * 9); c.globalAlpha = Math.min(1, Math.max(0, e)); huruf(g); c.restore(); }); c.globalAlpha = 1; }

    /* ---- H. kilau emas menyapu logo, cincin partikel menyebar ---- */
    const kp = pr(t, 12.05, 13.35);
    if (kp > 0 && kp < 1) {
      const semua = new Path2D(D.luar); poli(semua, [[82, 76], [68, 40], [58, 54], [46, 28], [28, 76]]);
      const x = mix(40, L[8].x1 + 105, io(kp)), gr = c.createLinearGradient(x - 60, 0, x + 60, 50), pt = gelap ? '246,176,84' : '255,206,140';
      gr.addColorStop(0, `rgba(${pt},0)`); gr.addColorStop(.42, `rgba(${pt},.55)`); gr.addColorStop(.5, gelap ? 'rgba(232,119,46,.95)' : 'rgba(255,246,228,.95)'); gr.addColorStop(.58, `rgba(${pt},.55)`); gr.addColorStop(1, `rgba(${pt},0)`);
      c.fillStyle = gr; c.fill(semua, 'evenodd'); L.forEach(huruf);
    }
    const cp = pr(t, 12.15, 13.9);
    if (cp > 0 && cp < 1) for (const d of D.debu) { const e = out(cp), a = d.a + cp * d.w * 1.1, r = mix(96, 118 + 72 * d.r, e); c.globalAlpha = Math.sin(Math.PI * Math.pow(cp, .6)) * .9; c.fillStyle = d.e ? EMAS : OR; c.beginPath(); c.arc(SC.x + r * Math.cos(a), SC.y + r * Math.sin(a) * .92, d.s, 0, 7); c.fill(); }
    if (t > 12.1 && t < 14.3) for (const d of D.kilau) { const p = pr(t, 12.2 + d.t * 1.3, 12.8 + d.t * 1.3); if (p <= 0 || p >= 1) continue; const q = d.s * Math.sin(Math.PI * p), x = SC.x + 118 * d.r * Math.cos(d.a), y = SC.y + 112 * d.r * Math.sin(d.a); c.globalAlpha = 1; c.fillStyle = EMAS; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? q * .24 : q, a = i * Math.PI / 4 + p * .6; c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); c.fill(); }
    c.globalAlpha = 1;
  }
  const API = { DUR, gambar }; if (typeof window !== 'undefined') window.LogoRuangPeta = API;
  if (typeof HTMLElement === 'undefined' || !window.customElements || customElements.get('logo-ruang-peta')) return;
  const akar = document.documentElement, kurangi = matchMedia('(prefers-reduced-motion: reduce)');
  class LogoRP extends HTMLElement {
    connectedCallback() {
      if (this.k) { this.nyala(); return; }
      this.setAttribute('role', 'img'); if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Logo Ruang Peta, jasa pembuatan peta');
      this.style.display = this.style.display || 'block'; if (!this.susun) this.style.aspectRatio = '11 / 10';
      this.k = document.createElement('canvas'); this.k.style.cssText = 'display:block;width:100%;height:100%;transition:opacity .4s'; this.replaceChildren(this.k); this.c = this.k.getContext('2d');
      this.t = 0; this.fase = 'main'; this.tunggu = 0; this.tampak = false;
      if (this.hasAttribute('tunda')) { this.t = DUR; this.fase = 'jeda'; this.tunggu = this.lama - +this.getAttribute('tunda'); }   /* tampil utuh dulu, baru bergerak */
      this.nyala();
    }
    nyala() {
      this.ro = new ResizeObserver(() => this.ukur()); this.ro.observe(this);
      this.io = new IntersectionObserver((e) => { this.tampak = e[e.length - 1].isIntersecting; this.jalan(); }); this.io.observe(this);
      this.mo = new MutationObserver(() => { this.lukis(); this.jalan(); }); this.mo.observe(akar, { attributes: true, attributeFilter: ['data-mode', 'data-motion', 'data-jeda'] });
      this.lihat = () => this.jalan(); document.addEventListener('visibilitychange', this.lihat); kurangi.addEventListener('change', this.lihat); this.ukur();
    }
    disconnectedCallback() { this.ro.disconnect(); this.io.disconnect(); this.mo.disconnect(); document.removeEventListener('visibilitychange', this.lihat); kurangi.removeEventListener('change', this.lihat); cancelAnimationFrame(this.r); this.r = 0; }
    get diam() { return kurangi.matches || akar.dataset.motion === 'off' || 'jeda' in akar.dataset; }
    get lama() { return this.hasAttribute('jeda') ? Math.max(0, +this.getAttribute('jeda') || 0) : 30; }
    get tema() { return this.getAttribute('tema') || (akar.dataset.mode === 'dark' ? 'gelap' : 'terang'); }
    ukur() { const b = this.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h) return; if (w !== this.k.width || h !== this.k.height) { this.k.width = w; this.k.height = h; } this.lukis(); }
    lukis() { if (this.k.width) gambar(this.c, this.k.width, this.k.height, this.diam ? DUR : this.t, { tema: this.tema, kotak: [440, 400], susunan: this.susun ? this.susun(this.k.width, this.k.height) : null }); }
    ulang() { this.t = 0; this.fase = 'main'; this.k.style.opacity = 1; this.jalan(); }
    jalan() {
      if (this.diam) { cancelAnimationFrame(this.r); this.r = 0; this.t = DUR; this.fase = 'jeda'; this.tunggu = 1e9 /* langsung mulai lagi saat jeda dilepas */; this.k.style.opacity = 1; this.lukis(); return; }
      if (this.r || !this.tampak || document.hidden) return;
      let lalu = 0;
      const langkah = (now) => {
        this.r = 0; if (!this.tampak || document.hidden || this.diam) return;
        const dt = lalu ? Math.min(.1, (now - lalu) / 1000) : 0; lalu = now;
        if (this.fase === 'main') { this.t = Math.min(DUR, this.t + dt); this.lukis(); if (this.t >= DUR) { this.fase = 'jeda'; this.tunggu = 0; if (this.hasAttribute('sekali')) return; } }
        else { this.tunggu += dt; const j = this.lama; if (this.tunggu >= j - .4) this.k.style.opacity = 0; if (this.tunggu >= j) { this.t = 0; this.fase = 'main'; this.lukis(); this.k.style.opacity = 1; } }
        this.r = requestAnimationFrame(langkah);
      };
      if (this.fase === 'jeda' && this.hasAttribute('sekali')) return;
      this.r = requestAnimationFrame(langkah);
    }
  }
  customElements.define('logo-ruang-peta', LogoRP);

})();
