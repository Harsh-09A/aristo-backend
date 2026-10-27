import React from "react";

const ContactMeta = () => {
  const contactInfoList = [
    {
      title: "Get in Touch",
      phone: "+919130307464",
      phoneLink: "tel:+919130307464", // Changed phoneLink to tel: URI
    },
    {
      title: "Email Us",
      mail: "info@aristouniversal.com",
      mailLink: "mailto:info@aristouniversal.com", // Changed mailLink to direct email address
    },
    {
      title: "Visit Us",
      address: "Mahavir Icon, B 408 & 409, Plot 89 & 90, Sector 15, CBD Belapur, Navi Mumbai, Maharashtra 400614",
     
    },
  ];
// 022 2756 0408 / 022 2757 0408/ +919130307464
  return (
    <div className="row mb-4 mb-lg-5">
      {contactInfoList.map((contact, index) => (
        <div className="col-auto" key={index}>
          <div className="contact-info">
            <p className="info-title">{contact.title}</p>
            {contact.phone && (
              <h6 className="info-phone">
                <a href={contact.phoneLink}>{contact.phone}</a>
              </h6>
            )}
            {contact.mail && (
              <h6 className="info-mail">
                <a href={contact.mailLink}>{contact.mail}</a>
              </h6>
            )}
            {contact.address && (
              <h6 className="text-white pe-3">
                <a>{contact.address}</a>
              </h6>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ContactMeta;
