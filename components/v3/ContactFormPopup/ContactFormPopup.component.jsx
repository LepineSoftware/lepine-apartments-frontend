import { createContext } from 'react';
import Image from 'next/image';
import CloseIcon from '../../../assets/svg/menuCloseLight.svg';

// Lets forms rendered inside the popup know they are not the on-page section,
// so they don't claim page anchors like #contact.
export const InContactFormPopup = createContext(false);

const ContactFormPopup = ({ contactPopupIsActive, setContactPopupIsActive, children }) => {
    const classes = ['contactFormPopup'];
    contactPopupIsActive && classes.push('active');

    return (
        <section className={classes.join(' ')}>
            <div className="contactFormPopup__close themeBtn" onClick={() => setContactPopupIsActive(false)}>
                <Image src={CloseIcon} height={20} width={20} alt="Close" />
            </div>

            <div className="contactFormPopup__content">
                <InContactFormPopup.Provider value={true}>
                    {children}
                </InContactFormPopup.Provider>
            </div>
        </section>
    )
}

export default ContactFormPopup;
