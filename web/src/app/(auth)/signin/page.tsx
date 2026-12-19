import FormSignIn from "@/components/shared/form/FormSignIn";
import Showcase from "@/components/shared/Showcase";
import GoogleSignin from "@/helpers/SigninGoogleBtn";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

const SignUpPage = () => {
  return (
    <section>
      <div className="app-container flex min-h-screen max-w-5xl items-center justify-center">
        <div className="border-border flex w-full flex-col-reverse overflow-hidden rounded-2xl md:flex-row md:border">
          {/* left */}
          <Showcase />
          {/* right */}
          <div className="md:bg-secondary-bg relative mt-5 flex flex-col items-start justify-center md:mt-0 md:w-1/2 md:p-8">
            <Link
              href="/"
              className="p14 mb-6 inline-flex items-center gap-1 md:hidden"
            >
              <ChevronLeft size={16} aria-hidden /> Back to home
            </Link>
            <div className="mb-6 w-full md:block">
              <h3>Welcome back</h3>
              <p>Log in to your store account</p>
            </div>
            <FormSignIn />

            <GoogleSignin />
            <p className="p14 mt-5 w-full text-center">
              Don&apos;t have an account ?{"   "}
              <Link href="/signup" className="text-primary underline">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignUpPage;
