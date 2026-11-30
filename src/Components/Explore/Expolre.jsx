import { useNavigate } from 'react-router-dom'
import './Expolre.css'
import '../Presence/Presence.css'
import layoutImage from '../../assets/layout.webp'
import phaseA from '../../assets/Layouts/janaharsha-phase-a.pdf'
import phaseBK from '../../assets/Layouts/janaharsha-phase-b-k.pdf'
import phaseBExtension from '../../assets/Layouts/janaharsha-phase-b-ext.pdf'
import phaseBExtensionLingampally from '../../assets/Layouts/janaharsha-phase-b-ext-lingampally.pdf'
import phaseCD from '../../assets/Layouts/janaharsha-phase-c-d.pdf'
import phaseDRaipol from '../../assets/Layouts/janaharsha-phase-d-raipol.pdf'
import phaseGF from '../../assets/Layouts/janaharsha-phase-g-f.pdf'
import phaseH from '../../assets/Layouts/janaharsha-phase-h.pdf'
import phaseH2 from '../../assets/Layouts/janaharsha-phase-h2.pdf'
import phaseJI from '../../assets/Layouts/janaharsha-phase-j-i.pdf'
import phaseL from '../../assets/Layouts/janaharsha-phase-l.pdf'
import phaseM from '../../assets/Layouts/janaharsha-phase-m.pdf'
import phaseNNaganpally from '../../assets/Layouts/janaharsha-phase-n-naganpally.pdf'
import phaseNPolkampally from '../../assets/Layouts/janaharsha-phase-n-polkampally.pdf'
import phasePQRV from '../../assets/Layouts/janaharsha-phase-p-q-r-v.pdf'
import phaseST from '../../assets/Layouts/janaharsha-phase-s-t.pdf'
import phaseU from '../../assets/Layouts/janaharsha-phase-u.pdf'

const phaseLayouts = [
    ['Phase A', 'Khalsa Ibrahimpatnam (incl. A Ext)', 'An established phase with convenient access to Ibrahimpatnam and nearby growth corridors.', phaseA],
    ['Phase B & K', 'Khalsa Ibrahimpatnam', 'A well-connected phase suited to residential planning and long-term investment.', phaseBK],
    ['Phase B Extension', 'Khalsa Ibrahimpatnam / Sitarampet', 'An extended layout with a practical location near growing local infrastructure.', phaseBExtension],
    ['Phase B Ext (Lingampally)', 'Lingampally, Manchal', 'A quieter phase with open surroundings and scope for future farmhouse living.', phaseBExtensionLingampally],
    ['Phase C & D', 'Manoharabad / Lingampally, Manchal', 'A developing location for buyers looking for space, access and future potential.', phaseCD],
    ['Phase D (Raipol)', 'Raipol, Ibrahimpatnam', 'A peaceful phase suited to farmhouse, plantation and relaxed weekend living.', phaseDRaipol],
    ['Phase G & F', 'Raipol, Ibrahimpatnam', 'A green and spacious setting for buyers planning a slower lifestyle outside the city.', phaseGF],
    ['Phase H', 'Raipol, Ibrahimpatnam', 'A calm locality with room for future homes, gardens and plantation-led plans.', phaseH],
    ['Phase H2', 'Raipol, Ibrahimpatnam', 'An established Raipol option for buyers seeking a quieter plot investment.', phaseH2],
    ['Phase J & I', 'Janaharsha', 'A central Janaharsha phase with access to established roads and nearby amenities.', phaseJI],
    ['Phase L', 'Janaharsha', 'A flexible plotted phase for investment, future homes and family plans.', phaseL],
    ['Phase M', 'Janaharsha', 'A spacious layout within the larger Janaharsha landscape and its natural setting.', phaseM],
    ['Phase N (Naganpally)', 'Naganpally', 'A well-connected phase with a quieter setting and long-term appreciation potential.', phaseNNaganpally],
    ['Phase N (Polkampally)', 'Polkampally', 'An emerging phase suited to affordable plots and future-focused buyers.', phaseNPolkampally],
    ['Phase P, Q, R & V', 'Janaharsha', 'Multiple connected blocks offering more choice across plot sizes and plans.', phasePQRV],
    ['Phase S & T', 'Janaharsha', 'An established plotted setting for buyers planning a home or long-term holding.', phaseST],
    ['Phase U', 'Janaharsha', 'A spacious phase where plantation, open land and future living can come together.', phaseU],
]
function Explore() 
    { 
        return (
            
            //  {/* Layout Directory Section */}
            <section className="presence-layouts">
                <div className="presence-directory-heading">
                    <div>
                        <p className="presence-eyebrow">Layout directory</p>
                        <h2>Find your phase, then explore the <em>layout.</em></h2>
                    </div>
                    <p className="presence-layouts-intro">Open the relevant layout plan to review the phase and locality details before speaking with our team.</p>
                </div>
                <div className="phase-layout-grid">
                    {phaseLayouts.map(([phase, locality, description, layout]) => <article className="phase-layout-card" key={phase}>
                        <p>{locality}</p>
                        <h3>{phase}</h3>
                        <span>{description}</span>
                        <a className="phase-layout-link" href={layout} target="_blank" rel="noreferrer">View layout <span className="phase-layout-link-icon" aria-hidden="true">&#8599;</span></a>
                    </article>)}
                </div>
            </section>
        )
    }
    export default Explore;