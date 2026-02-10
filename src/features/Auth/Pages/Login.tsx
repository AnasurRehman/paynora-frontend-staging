import React, { useState } from "react";
import * as Yup from "yup";
import { emailRegex } from "@/helper";
import { FieldConfig } from "@/components/types";
import { FormGenerator } from "@/components/ui/forms";
import { Button } from "@/components";
import { useLogInMutation } from "../services";
import { useDispatch } from "react-redux";
import { setUserData } from "@/api/AuthSlice";
import LoginLogo from "@/assets/LoginLogo.png";

export interface SignInProps {
  rememberMe: boolean;
  Email: string;
  Password: string;
}

const Login: React.FC = () => {
  const dispatch = useDispatch();
  // const [initialValues, setInitialValues] = useState<SignInProps>({
  //   Email: "",
  //   Password: "",
  //   rememberMe: false,
  // });

  const [apiError, setApiError] = useState<string>("");
  const [login, { isLoading }] = useLogInMutation();
  const handleLogin = async ({
    Email,
    Password,
    // rememberMe,
  }: {
    Email: string;
    Password: string;
    rememberMe: boolean;
  }) => {
    const result: any = await login({ Email, Password });
    if (result?.data?.Status) {
      dispatch(
        setUserData({
          "im-accessToken": result?.data?.Data?.AccessToken,
          email: Email,
          name: result?.data?.Data?.Name,
        }),
      );
    } else {
      setApiError(
        result?.error?.data?.message || "Login failed. Please try again.",
      );
    }
  };

  const loginFields: FieldConfig[] = [
    {
      name: "Email",
      label: "Email",
      type: "text",
      required: true,
      // value: initialValues.Email,
      placeholder: "Enter your email",
      customValidation: Yup.string()
        .matches(emailRegex, "Email is not valid")
        .max(50, "Email is too long!")
        .required("Email is required"),
      labelClassName: "text-textBlack font-medium text-thirteen font-inter",
      innerClassName: "border border-borderGray  bg-inputBgColor rounded-six",
      inputClass: "text-inputColor text-sm",
    },
    {
      name: "Password",
      label: "Password",
      type: "password",
      // value: initialValues.password,
      entity: "password",
      required: true,
      placeholder: "Enter your Password",
      labelClassName: "text-textBlack font-medium text-thirteen font-inter",
      innerClassName: "border border-borderGray bg-inputBgColor rounded-six",
      inputClass: "text-inputColor font-roboto text-sm ",
      forgetPassword: true,
      customValidation: Yup.string().required("Password is required"),
    },
  ];

  return (
    <div className="bg-[url('/src/assets/loginBg.jpg')]  flex items-center justify-center flex-col lg:bg-no-repeat lg:bg-cover w-full overflow-hidden h-screen ">
      <div className="p-6 w-3/4 md:2/3 lg:w-2/5 xl:w-1/4  bg-white rounded-xl">
        <div className="flex flex-col items-center space-y-4">
          <img src={LoginLogo} alt="Login Logo" className="w-40 pt-3" />
          {/* <h1 className="text-center text-textBlack font-bold mb-2.5 text-twentyfour font-inter">
            Inventory Management System
          </h1> */}
          <h3 className="text-textBlack/70 text-center font-semibold mb-2.5 text-lg font-roboto">
            Log in to access your Inventory
          </h3>
        </div>
        {apiError && (
          <div className="my-6 rounded-lg bg-red-300 p-2 font-semibold text-textError">
            {apiError}
          </div>
        )}
        <FormGenerator
          fields={loginFields}
          onSubmit={handleLogin}
          formClassName="w-full"
          formID="login"
          // buttonText="Sign In"
          // submitClassName="my-4"
        />
        <Button
          loading={isLoading}
          form="login"
          disabled={isLoading}
          type="submit"
          className="w-full rounded-sm py-3"
          variant={"default"}
        >
          Sign In
        </Button>
      </div>
    </div>
  );
};

export default Login;
