import React from 'react';
import { Card } from '../components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { HelpCircle, Mail, MessageSquare, Phone } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Link } from 'react-router-dom';

const Asistenta = () => {
  const faqs = [
    {
      question: 'Cât durează livrarea serverului?',
      answer: 'Serverul tău va fi pregătit și livrat automat în maxim 5 minute după confirmarea plății.'
    },
    {
      question: 'Ce metode de plată acceptați?',
      answer: 'Acceptăm plăți prin PayPal, card de credit/debit și alte metode electronice de plată.'
    },
    {
      question: 'Pot schimba planul după achiziție?',
      answer: 'Da, poți face upgrade sau downgrade la planul tău oricând din panoul de administrare. Diferența de preț va fi calculată proporțional.'
    },
    {
      question: 'Oferiti protecție împotriva atacurilor DDoS?',
      answer: 'Da, toate serverele noastre beneficiază de protecție avansată DDoS 24/7 pentru a asigura stabilitatea și disponibilitatea serverului tău.'
    },
    {
      question: 'Cum pot instala plugin-uri sau mod-uri custom?',
      answer: 'Poți instala plugin-uri și mod-uri prin FTP sau prin panoul de control. Echipa noastră de suport te poate ajuta cu instalară dacă întâmpini dificultăți.'
    },
    {
      question: 'Exista o garanie de rambursare?',
      answer: 'Da, oferim o garanție de rambursare de 7 zile dacă nu ești mulțumit de serviciile noastre.'
    },
    {
      question: 'Cât de repede este suportul tehnic?',
      answer: 'Echipa noastră de suport este disponibilă 24/7 și răspunde de obicei în maxim 30 de minute.'
    },
    {
      question: 'Pot avea mai multe servere?',
      answer: 'Absolut! Poți comanda câte servere dorești pentru diferite jocuri sau configurații.'
    }
  ];

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold neon-red mb-4" data-testid="support-title">Centrul de Asistență</h1>
          <p className="text-gray-400 text-lg" data-testid="support-subtitle">Suntem aici să te ajutăm!</p>
        </div>

        {/* Contact Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="glass-red p-6 text-center space-y-3 hover:scale-105 transition-transform" data-testid="contact-ticket">
            <MessageSquare className="w-12 h-12 text-red-500 mx-auto" />
            <h3 className="text-xl font-bold text-white">Ticket Suport</h3>
            <p className="text-gray-400 text-sm">Răspuns în max 30 min</p>
            <Link to="/tickets">
              <Button className="bg-red-600 hover:bg-red-700 w-full" data-testid="contact-ticket-button">
                Deschide Ticket
              </Button>
            </Link>
          </Card>

          <Card className="glass-red p-6 text-center space-y-3 hover:scale-105 transition-transform" data-testid="contact-email">
            <Mail className="w-12 h-12 text-red-500 mx-auto" />
            <h3 className="text-xl font-bold text-white">Email</h3>
            <p className="text-gray-400 text-sm">support@gamehost.ro</p>
            <Button className="bg-red-600 hover:bg-red-700 w-full" data-testid="contact-email-button">
              Trimite Email
            </Button>
          </Card>

          <Card className="glass-red p-6 text-center space-y-3 hover:scale-105 transition-transform" data-testid="contact-phone">
            <Phone className="w-12 h-12 text-red-500 mx-auto" />
            <h3 className="text-xl font-bold text-white">Telefon</h3>
            <p className="text-gray-400 text-sm">+40 123 456 789</p>
            <Button className="bg-red-600 hover:bg-red-700 w-full" data-testid="contact-phone-button">
              Suna Acum
            </Button>
          </Card>
        </div>

        {/* FAQ Section */}
        <Card className="glass-red p-8">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-8 h-8 text-red-500" />
            <h2 className="text-3xl font-bold text-white" data-testid="faq-title">ÎntreÃri Frecvente</h2>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-gray-700" data-testid={`faq-item-${index}`}>
                <AccordionTrigger className="text-white hover:text-red-500 text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </div>
    </div>
  );
};

export default Asistenta;
