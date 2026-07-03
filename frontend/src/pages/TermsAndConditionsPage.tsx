import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface TermsAndConditionsPageProps {
  onBack: () => void;
}

export function TermsAndConditionsPage({ onBack }: TermsAndConditionsPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f9fc] to-[#e4f3f0] p-4 md:p-8 font-sans overflow-y-auto">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 md:p-12">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-[#00236f] transition-colors mb-10 text-[14px] font-bold tracking-wide"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour
        </button>

        <div className="space-y-10">
          <div>
            <h1 className="text-[32px] md:text-[40px] font-bold text-[#00236f] tracking-tight mb-4 leading-tight">
              Conditions Générales d'Utilisation
            </h1>
            <p className="text-slate-500 text-[15px] font-medium">
              Dernière mise à jour : 29 Avril 2026
            </p>
          </div>

          <div className="w-16 h-1 bg-[#60f1b2] rounded-full"></div>

          <div className="space-y-8 text-slate-700">
            <section className="space-y-4">
              <h2 className="text-[22px] font-semibold text-[#143265] tracking-tight">1. Acceptation des conditions</h2>
              <p className="text-[15px] leading-relaxed">
                En accédant à l'espace <span className="font-semibold">Élan Corporate</span>, vous acceptez d'être lié par les présentes Conditions Générales d'Utilisation. Si vous n'acceptez pas ces conditions, veuillez vous abstenir d'utiliser nos services ou d'accéder à ce portail.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-[22px] font-semibold text-[#143265] tracking-tight">2. Utilisation du service</h2>
              <p className="text-[15px] leading-relaxed">
                Ce portail est strictement réservé aux employés, managers, personnel des ressources humaines et partenaires autorisés d'Élan Corporate. Tout accès non autorisé, tentative de piratage, partage d'identifiants de connexion ou utilisation frauduleuse du système entraînera des sanctions disciplinaires immédiates et d'éventuelles poursuites judiciaires, conformément à la politique de sécurité de l'entreprise.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-[22px] font-semibold text-[#143265] tracking-tight">3. Confidentialité des données</h2>
              <p className="text-[15px] leading-relaxed">
                Les informations, documents et données personnelles contenus dans ce portail sont strictement confidentiels. Il est formellement interdit de partager, copier, capturer (par capture d'écran ou autre moyen) ou distribuer des données internes, des informations sur les employés, des documents financiers ou toute autre donnée sensible en dehors du cadre professionnel strict et des outils de communication officiels de l'entreprise.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-[22px] font-semibold text-[#143265] tracking-tight">4. Modifications des conditions</h2>
              <p className="text-[15px] leading-relaxed">
                Élan Corporate se réserve le droit exclusif de modifier, mettre à jour ou remplacer ces conditions générales à tout moment, afin de se conformer à de nouvelles réglementations ou d'adapter les règles d'utilisation de ses outils. Les modifications prendront effet dès leur publication sur cette page. Nous vous encourageons à consulter régulièrement cette page pour rester informé des dernières mises à jour.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-[22px] font-semibold text-[#143265] tracking-tight">5. Responsabilités</h2>
              <p className="text-[15px] leading-relaxed">
                L'utilisateur est seul responsable de l'usage qu'il fait des informations présentes sur le portail et des conséquences de cet usage. Élan Corporate décline toute responsabilité quant à l'utilisation non conforme des données par un utilisateur. Chaque action sur le portail est enregistrée et liée au compte de l'utilisateur.
              </p>
            </section>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[13px] font-medium text-slate-400">
                © 2026 Élan Corporate. Tous droits réservés.
            </p>
            <div className="flex gap-4">
                <button className="text-[13px] font-bold text-[#143265] hover:underline transition-all">Politique de confidentialité</button>
                <button className="text-[13px] font-bold text-[#143265] hover:underline transition-all">Support IT</button>
            </div>
        </div>
      </div>
    </div>
  );
}
