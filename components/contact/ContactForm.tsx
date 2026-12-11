'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase-client';

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: insertError } = await supabase
      .from('contact_messages')
      .insert({
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        message: form.message,
        status: 'new',
      });

    setLoading(false);

    if (insertError) {
      setError("Une erreur est survenue lors de l'envoi. Veuillez réessayer.");
      return;
    }

    setSuccess(true);
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setTimeout(() => setSuccess(false), 5000);
  };

  if (success) {
    return (
      <div className="rounded-lg bg-brand-green/10 p-4 text-center" role="status">
        <p className="font-semibold text-brand-green">
          ✅ Votre message a bien été envoyé. Nous vous répondrons vite.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nom *
          </label>
          <input
            id="name"
            name="name"
            required
            type="text"
            value={form.name}
            onChange={handleChange}
            className="input-field mt-1"
            placeholder="Votre nom"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Email *
          </label>
          <input
            id="email"
            name="email"
            required
            type="email"
            value={form.email}
            onChange={handleChange}
            className="input-field mt-1"
            placeholder="vous@exemple.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Téléphone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          className="input-field mt-1"
          placeholder="+242 ..."
        />
      </div>

      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Objet *
        </label>
        <input
          id="subject"
          name="subject"
          required
          type="text"
          value={form.subject}
          onChange={handleChange}
          className="input-field mt-1"
          placeholder="Sujet du message"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          value={form.message}
          onChange={handleChange}
          className="input-field mt-1"
          placeholder="Votre message..."
        />
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Envoi en cours...' : 'Envoyer le message'}
      </button>
    </form>
  );
}
