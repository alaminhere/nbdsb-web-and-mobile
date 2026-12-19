"use client";

import { Send } from "lucide-react";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Textarea from "../../ui/textarea";
import { useForm } from "react-hook-form";
import { useSendContactEmailMutation } from "@/redux/feature/contactApi";
import getApiErrorMessage from "@/helpers/getApiErrorMessage";
import handleAlert from "@/helpers/handleAlert";

const MESSAGE_MIN = 20;
const MESSAGE_MAX = 1000;

export type contactForm = {
  name: string;
  email: string;
  phone: number;
  subject: string;
  message: string;
};

const ContactForm = () => {
  const {
    reset,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<contactForm>();

  const [sendContactEmail, { isLoading }] = useSendContactEmailMutation();

  const onSubmit = async (data: contactForm) => {
    try {
      const res = await sendContactEmail(data).unwrap();
      handleAlert(res.success, res.message);
      reset();
    } catch (err) {
      const message = getApiErrorMessage(err);
      handleAlert(false, message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2>Send us a message</h2>
      <p className="p12 mt-1">Fields marked * are required.</p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Full name *"
          placeholder="Your full name"
          autoComplete="name"
          {...register("name", {
            required: "Name is required",
          })}
          error={errors.name}
        />
        <Input
          label="Email address *"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address",
            },
          })}
          error={errors.email}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Phone *"
          type="number"
          placeholder="What is this about?"
          {...register("phone", { required: "Phone is require" })}
          error={errors.phone}
        />
        <Input
          label="Subject *"
          placeholder="What is this about?"
          {...register("subject", { required: "Subject is require" })}
          error={errors.subject}
        />
      </div>

      <div className="mt-4">
        <Textarea
          label="Message *"
          rows={5}
          maxLength={MESSAGE_MAX}
          minLength={MESSAGE_MIN}
          placeholder="Tell us how we can help. Please do not share medical records or ID numbers."
          {...register("message", { required: "Message is require" })}
          error={errors.message}
        />
      </div>

      <Button
        type="submit"
        className="mt-5"
        disabled={isLoading}
        loading={isLoading}
      >
        {isLoading ? "Sending..." : "Send Message"}
        {!isLoading && <Send size={16} className="text-current" />}
      </Button>
    </form>
  );
};

export default ContactForm;
