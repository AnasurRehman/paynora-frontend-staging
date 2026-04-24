import {
  Button,
  CustomAutocompleteSelect,
  CustomSelect,
  FormInput,
  FormTextArea,
  ListingHeader,
  NotificationModal,
} from "@/components";
import { Loader } from "@/components/svg";
import { useGetAllProductsQuery } from "@/features/Product/service";
import { cn } from "@/lib/utils";
import { FieldArray, Form, FormikProvider, useFormik } from "formik";
import {
  IdCard,
  LaptopMinimalCheck,
  PhoneCall,
  Plus,
  Search,
  TriangleAlert,
  X,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import * as Yup from "yup";
import { useCreateSaleMutation } from "../service";
import {
  // useGetAllCustomersQuery,
  useLazyGetAllCustomersQuery,
} from "@/features/Customers/service";
import Invoice from "@/components/pdfx/templates/Invoice";
import Logo from "@/assets/Logo.png";
import { useSelector } from "react-redux";
import { RootState } from "@/api/store";

export interface SaleItem {
  productId: number | null;
  productName: string;
  sellingPrice: number | null;
  attributes: Array<{ key: string; value: string }>;
}

const transformAttributes = (attrs: any) => {
  if (!Array.isArray(attrs)) return {};

  return attrs.reduce((acc: any, cur: any) => {
    if (cur?.key && cur?.value) {
      acc[cur.key] = cur.value;
    }
    return acc;
  }, {});
};

// Prevents mouse scroll from changing number input values
const preventScrollChange = (e: React.WheelEvent<HTMLInputElement>) => {
  (e.target as HTMLInputElement).blur();
};

// Formats a raw digit string into XXXXX-XXXXXXX-X pattern
// Returns the masked display string; strip dashes before storing/validating
const formatCNIC = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
};

const CreateSale: React.FC = () => {
  const userName = useSelector((state: RootState) => state.auth.userData.name);
  const [customerSearch, setCustomerSearch] = useState<string>("");
  const [customerLocalSearch, setCustomerLocalSearch] = useState<string>("");
  const [checkTotaldiv, setCheckTotaldiv] = useState<boolean>(false);
  const [productSearch, setProductSearch] = useState<string>("");
  const [productLocalSearch, setProductLocalSearch] = useState<string>("");
  const [apiResponse, setApiResponse] = useState<{
    type: "SUCCESS" | "ERROR" | null;
    message: string;
    open: boolean;
    saleId?: string | number;
  }>({ type: null, message: "", open: false, saleId: "" });

  const [createSale, { isLoading }] = useCreateSaleMutation();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCustomerSearch(customerLocalSearch);
    }, 400);

    return () => clearTimeout(timeout);
  }, [customerLocalSearch]);

  const handleProductSearch = (e: any) => {
    if (e.key === "Backspace" && productLocalSearch.length === 1) {
      setProductSearch("");
    } else {
      setProductSearch(productLocalSearch.trim());
    }
  };

  const {
    data: GetProducts,
    isLoading: areProductsLoading,
    isFetching: areProductsFetching,
  } = useGetAllProductsQuery({
    filters: { Active: 1, ProductName: productSearch },
  });

  const [
    findCustomer,
    {
      data: GetCustomers,
      isLoading: areCustomersLoading,
      isFetching: areCustomersFetching,
    },
  ] = useLazyGetAllCustomersQuery();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!customerSearch) return;

    findCustomer({ filters: { Search: customerSearch } });
  }, [customerSearch]);

  const validateFullName = (inputValue: string): string => {
    let formattedValue = inputValue.replace(/\s{2,}/g, " ");
    return formattedValue.trimStart();
  };

  const handleProductSearchChange = (value: string) => {
    const validatedValue = validateFullName(value);
    setProductLocalSearch(validatedValue);
  };

  const handleCreateSale = async (e: any) => {
    const payload = {
      customer: {
        name: e.customerName,
        phone: e.customerPhone,
        cnic: e.customerCNIC.replace(/\D/g, ""),
        address: e.customerAddress,
      },
      saleType: e.saleType === 1 ? "INSTALLMENT" : "FULL",
      items: e.items.map((item: any) => ({
        ...item,
        attributes: transformAttributes(item.attributes),
      })),
      installment:
        e.saleType === 1
          ? {
              advancePaid: e?.installmentAdvancePaid,
              installmentCount: e?.installmentCount,
              installmentAmount: e?.installmentAmount,
            }
          : null,
      guarantor:
        e.saleType === 1
          ? {
              name: e?.guarantorName,
              cnic: e?.guarantorCNIC?.replace(/\D/g, ""),
              phone: e?.guarantorPhone,
              relation: e?.guarantorRelation,
              address: e?.guarantorAddress,
            }
          : null,
    };
    await createSale(payload).then((res: any) => {
      if (res?.data) {
        setApiResponse({
          type: "SUCCESS",
          message: res?.data?.Message,
          open: true,
          saleId: res?.data?.SaleId,
        });
      } else
        setApiResponse({
          type: "ERROR",
          message: res?.error?.data?.message,
          open: true,
        });
    });
  };

  const validationSchema = Yup.object({
    customerName: Yup.string().required("Customer name is required"),
    customerPhone: Yup.string()
      .required("Customer phone is required")
      .test("phone-format", "Invalid format", function (value) {
        if (!value) return false;

        // 1. Check if user typed '92' without the '+'
        if (value.startsWith("92")) {
          return this.createError({
            message:
              "Phone starting with 92 must include '+' prefix (e.g., +92)",
          });
        }

        // 2. If it starts with +92, check for exactly 13 characters
        if (value.startsWith("+92")) {
          return value.length === 13
            ? true
            : this.createError({
                message: "Phone (+92) must be 13 characters total",
              });
        }

        // 3. Otherwise, check for exactly 11 digits (Standard local format)
        if (value.length !== 11) {
          return this.createError({
            message: "Local format must be exactly 11 digits",
          });
        }

        return true;
      })
      .matches(/^\+?\d+$/, "Phone must contain only numbers and a '+' prefix"),
    customerCNIC: Yup.string()
      .required("Customer CNIC is required")
      .test("len", "CNIC must be exactly 13 digits", (val) => {
        if (!val) return false;
        return val.replace(/\D/g, "").length === 13;
      }),
    customerAddress: Yup.string().required("Customer address is required"),

    saleType: Yup.number().oneOf([0, 1]).required("Sale type is required"),

    items: Yup.array()
      .of(
        Yup.object({
          productId: Yup.number().required(),
          productName: Yup.string().required(),
          sellingPrice: Yup.number()
            .typeError("Price must be a number")
            .positive("Price must be greater than 0")
            .required("Selling price is required"),

          attributes: Yup.array().of(
            Yup.object({
              key: Yup.string(),
              value: Yup.string(),
            }).test(
              "key-value-pair",
              "Both attribute name and value are required",
              function (attr) {
                if (!attr) return true;
                const { key, value } = attr;
                if (!key && !value) return true;
                if (key && value) return true;
                return false;
              },
            ),
          ),
        }),
      )
      .min(1, "At least one product is required"),

    /* INSTALLMENT ONLY */
    installmentAdvancePaid: Yup.number()
      .nullable()
      .when("saleType", {
        is: 1,
        then: (schema) =>
          schema
            .typeError("Advance must be a number")
            .min(0, "Advance cannot be negative")
            .required("Advance is required"),
        otherwise: (schema) => schema.notRequired(),
      }),

    installmentCount: Yup.number()
      .nullable()
      .when("saleType", {
        is: 1,
        then: (schema) =>
          schema
            .typeError("Installment count must be a number")
            .min(1, "Minimum 1 installment")
            .required("Installment count is required"),
        otherwise: (schema) => schema.notRequired(),
      }),

    installmentAmount: Yup.number()
      .nullable()
      .when("saleType", {
        is: 1,
        then: (schema) =>
          schema
            .typeError("Installment amount must be a number")
            .positive("Installment must be greater than 0")
            .required("Installment amount is required")
            .test(
              "matches-calculated",
              "Amount doesn't match: (Total − Advance) ÷ No. of Installments",
              function (value) {
                const { installmentAdvancePaid, installmentCount, items } =
                  this.parent;
                if (
                  !value ||
                  !installmentCount ||
                  Number(installmentCount) <= 0
                )
                  return true;
                const total = (items ?? []).reduce(
                  (sum: number, item: any) =>
                    sum + Number(item?.sellingPrice || 0),
                  0,
                );
                const calculated =
                  (total - Number(installmentAdvancePaid || 0)) /
                  Number(installmentCount);
                // Allow up to 1 rupee rounding tolerance
                return Math.abs(Number(value) - calculated) < 1;
              },
            ),
        otherwise: (schema) => schema.notRequired(),
      }),

    guarantorName: Yup.string().when("saleType", {
      is: 1,
      then: (schema) => schema.required("Guarantor name is required"),
    }),
    guarantorCNIC: Yup.string().when("saleType", {
      is: 1,
      then: (schema) =>
        schema
          .required("Guarantor CNIC is required")
          .test("len", "CNIC must be exactly 13 digits", (val) => {
            if (!val) return false;
            return val.replace(/\D/g, "").length === 13;
          }),
    }),
    guarantorPhone: Yup.string().when("saleType", {
      is: 1,
      then: (schema) =>
        schema
          .required("Guarantor phone is required")
          .test("phone-format", "Invalid format", function (value) {
            if (!value) return false;

            // 1. Check if user typed '92' without the '+'
            if (value.startsWith("92")) {
              return this.createError({
                message:
                  "Phone starting with 92 must include '+' prefix (e.g., +92)",
              });
            }

            // 2. If it starts with +92, check for exactly 13 characters
            if (value.startsWith("+92")) {
              return value.length === 13
                ? true
                : this.createError({
                    message: "Phone (+92) must be 13 characters total",
                  });
            }

            // 3. Otherwise, check for exactly 11 digits (Standard local format)
            if (value.length !== 11) {
              return this.createError({
                message: "Local format must be exactly 11 digits",
              });
            }

            return true;
          })
          .matches(
            /^\+?\d+$/,
            "Phone must contain only numbers and a '+' prefix",
          ),
    }),
    guarantorRelation: Yup.string().when("saleType", {
      is: 1,
      then: (schema) => schema.required("Guarantor relation is required"),
    }),
    guarantorAddress: Yup.string().when("saleType", {
      is: 1,
      then: (schema) => schema.required("Guarantor address is required"),
    }),
  });

  const initialValues = {
    customerID: null,
    customerName: "",
    customerPhone: "",
    customerCNIC: "",
    customerAddress: "",
    saleType: null,
    items: [] as SaleItem[],
    installmentAdvancePaid: null,
    installmentCount: null,
    installmentAmount: null,
    guarantorName: "",
    guarantorCNIC: "",
    guarantorPhone: "",
    guarantorRelation: "",
    guarantorAddress: "",
  };

  const formik = useFormik({
    initialValues,
    onSubmit: (e) => handleCreateSale(e),
    validationSchema,
  });

  const totalAmount = formik.values.items.reduce(
    (sum, item) => sum + Number(item.sellingPrice || 0),
    0,
  );

  const remaining =
    totalAmount - Number(formik.values.installmentAdvancePaid || 0);

  const installmentCount = Number(formik.values.installmentCount || 0);

  const perInstallment =
    installmentCount > 0 ? remaining / installmentCount : 0;

  const customerOptions =
    GetCustomers?.Data?.map((c: any) => ({
      value: String(c.CustomerID),
      label: `${c.Name} • ${c.Phone}`,
      raw: c, // keep full object
    })) ?? [];

  return (
    <>
      <FormikProvider value={formik}>
        <ListingHeader heading="Create Sale" />
        <Form className="flex gap-4 my-2">
          <div className="md:w-2/3 h-[90vh] overflow-y-auto p-5 space-y-4 bg-white rounded-lg border border-gray-200 shadow-lg">
            {/* Customer Details */}
            <div className=" p-4 border border-gray-300 rounded-lg">
              <h1 className="text-xl pb-4 font-semibold text-textBlack">
                Customer details
              </h1>
              <CustomAutocompleteSelect
                className="w-full md:w-1/2 lg:w-1/2 xl:w-1/3 mb-4"
                label="Search Customer"
                placeholder="Phone/CNIC"
                value={""}
                options={customerOptions}
                loading={areCustomersFetching || areCustomersLoading}
                renderOption={(option: any, isSelected: any) => (
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">
                      {option.raw.Name}
                    </span>

                    <div className="text-xs space-y-1 mt-1 hover:text-white">
                      <h1 className="flex items-center">
                        <PhoneCall />:
                        <span className="ml-1">{option.raw.Phone}</span>
                      </h1>
                      <h1 className="flex items-center">
                        <IdCard />:
                        <span className="ml-1">{option.raw.CNIC}</span>
                      </h1>
                    </div>

                    {isSelected && (
                      <span className="text-xs text-primary">Selected</span>
                    )}
                  </div>
                )}
                onChange={(selectedValue) => {
                  const selected = customerOptions.find(
                    (o: any) => o.value === selectedValue,
                  )?.raw;
                  if (!selected) return;

                  formik.setFieldValue("customerID", selected.CustomerID);
                  formik.setFieldValue("customerName", selected.Name);
                  formik.setFieldValue("customerPhone", selected.Phone);
                  formik.setFieldValue("customerCNIC", selected.CNIC);
                  formik.setFieldValue("customerAddress", selected.Address);
                }}
                onSearch={(value) => {
                  setCustomerLocalSearch(value.toString());
                }}
                isDisabled={areCustomersFetching}
              />

              <div className="grid grid-cols-3 gap-y-4 gap-x-4 border-t border-gray-300 py-3">
                <FormInput
                  required
                  className="h-fit col-span-1"
                  innerClassName="px-3 py-2 !border-gray-300"
                  label="Customer Name"
                  placeholder="Enter Customer Name"
                  value={formik.values.customerName}
                  onChange={(e) =>
                    formik.setFieldValue("customerName", e?.target?.value)
                  }
                  error={
                    formik.errors.customerName &&
                    formik.touched.customerName &&
                    formik.errors.customerName
                  }
                />
                <FormInput
                  required
                  className="h-fit  col-span-1"
                  innerClassName="px-3 py-2 !border-gray-300"
                  label="Customer CNIC"
                  placeholder="XXXXX-XXXXXXX-X"
                  maxLength={15}
                  value={formik.values.customerCNIC}
                  onChange={(e) =>
                    formik.setFieldValue(
                      "customerCNIC",
                      formatCNIC(e?.target?.value),
                    )
                  }
                  error={
                    formik.errors.customerCNIC &&
                    formik.touched.customerCNIC &&
                    formik.errors.customerCNIC
                  }
                />
                <FormInput
                  required
                  className="h-fit  col-span-1"
                  innerClassName="px-3 py-2 !border-gray-300"
                  label="Customer Phone"
                  type="number"
                  placeholder="Enter Customer Phone"
                  value={formik.values.customerPhone}
                  onWheel={preventScrollChange}
                  onChange={(e) =>
                    formik.setFieldValue("customerPhone", e?.target?.value)
                  }
                  error={
                    formik.errors.customerPhone &&
                    formik.touched.customerPhone &&
                    formik.errors.customerPhone
                  }
                />
                <FormTextArea
                  required
                  className="col-span-3"
                  innerClassName="px-3 py-2 !border-gray-300"
                  label="Customer Address"
                  placeholder="Enter customer address"
                  value={formik.values.customerAddress}
                  onChange={(e) =>
                    formik.setFieldValue("customerAddress", e.target.value)
                  }
                  error={
                    formik.errors.customerAddress &&
                    formik.touched.customerAddress &&
                    formik.errors.customerAddress
                  }
                />
              </div>
            </div>
            {/* Sale type*/}
            <CustomSelect
              required
              label="Sale Type"
              placeholder="Select the sale type"
              value={formik.values.saleType ?? ""}
              options={[
                { label: "Full Payment", value: 0 },
                { label: "Installment", value: 1 },
              ]}
              onChange={(e) => {
                formik.setFieldValue("saleType", e);
                formik.setFieldValue("items", initialValues.items);
                formik.setFieldValue(
                  "installmentAdvancePaid",
                  initialValues.installmentAdvancePaid,
                );
                formik.setFieldValue(
                  "installmentCount",
                  initialValues.installmentCount,
                );
                formik.setFieldValue(
                  "installmentAmount",
                  initialValues.installmentAmount,
                );
                formik.setFieldValue(
                  "guarantorName",
                  initialValues.guarantorName,
                );
                formik.setFieldValue(
                  "guarantorCNIC",
                  initialValues.guarantorCNIC,
                );
                formik.setFieldValue(
                  "guarantorPhone",
                  initialValues.guarantorPhone,
                );
                formik.setFieldValue(
                  "guarantorRelation",
                  initialValues.guarantorRelation,
                );
                formik.setFieldValue(
                  "guarantorAddress",
                  initialValues.guarantorAddress,
                );
                setCheckTotaldiv(false);
              }}
              error={
                formik.errors.saleType &&
                formik.touched.saleType &&
                formik.errors.saleType
              }
            />
            {/* Product Details */}
            <div className="p-4 border border-gray-300 rounded-lg">
              <h1 className="text-xl pb-4 font-semibold text-textBlack">
                Product details
              </h1>
              <FieldArray name="items">
                {(itemHelpers) => (
                  <>
                    {formik.values.items.length === 0 && (
                      <p className="text-sm text-gray-500">
                        No products added yet
                      </p>
                    )}

                    {formik.values.items.map((item, index) => (
                      <div
                        key={index}
                        className="border border-gray-300 rounded-lg p-4 mb-4"
                      >
                        {/* Item Header */}
                        <div className="relative flex space-x-2 items-start mb-3">
                          <FormInput
                            className="w-1/2"
                            label="Product Name"
                            labelClassName="text-sm"
                            innerClassName="px-3 py-2 !border-gray-300"
                            value={item.productName}
                            onChange={(e) =>
                              formik.setFieldValue(
                                `items.${index}.sellingPrice`,
                                e.target.value,
                              )
                            }
                            disabled
                          />
                          <FormInput
                            className="flex-1 "
                            label="Selling Price"
                            labelClassName="text-sm"
                            required
                            type="number"
                            innerClassName="px-3 py-2 !border-gray-300"
                            value={item.sellingPrice}
                            onWheel={preventScrollChange}
                            onChange={(e) =>
                              formik.setFieldValue(
                                `items.${index}.sellingPrice`,
                                e.target.value,
                              )
                            }
                            error={
                              formik.touched.items?.[index]?.sellingPrice &&
                              typeof formik.errors.items?.[index] ===
                                "object" &&
                              formik.errors.items?.[index]?.sellingPrice
                            }
                          />

                          <Button
                            variant={"textBtn"}
                            type="button"
                            className="text-red-500 absolute top-0 right-0 text-sm"
                            onClick={() => itemHelpers.remove(index)}
                            disabled={isLoading}
                          >
                            Remove
                          </Button>
                        </div>

                        {/* ATTRIBUTES */}
                        <FieldArray name={`items.${index}.attributes`}>
                          {(attrHelpers) => (
                            <>
                              <h3 className="font-medium text-sm mb-2">
                                Details
                              </h3>

                              {item.attributes.map((attr, attrIndex) => {
                                const attrRowError =
                                  typeof formik.errors.items?.[index] ===
                                    "object" &&
                                  typeof formik.errors.items[index]
                                    ?.attributes?.[attrIndex] === "string" &&
                                  formik.touched.items?.[index]?.attributes?.[
                                    attrIndex
                                  ]
                                    ? formik.errors.items[index].attributes[
                                        attrIndex
                                      ]
                                    : null;

                                return (
                                  <div
                                    key={attrIndex}
                                    className="flex flex-col gap-1 mb-2"
                                  >
                                    <div className="flex gap-2">
                                      <FormInput
                                        placeholder="Detail name (e.g. serial)"
                                        innerClassName="px-3 py-2 !border-gray-300"
                                        value={attr.key}
                                        onChange={(e) =>
                                          formik.setFieldValue(
                                            `items.${index}.attributes.${attrIndex}.key`,
                                            e.target.value,
                                          )
                                        }
                                        // error={attrRowError}
                                      />

                                      <FormInput
                                        placeholder="Value"
                                        innerClassName="px-3 py-2 !border-gray-300"
                                        value={attr.value}
                                        onChange={(e) =>
                                          formik.setFieldValue(
                                            `items.${index}.attributes.${attrIndex}.value`,
                                            e.target.value,
                                          )
                                        }
                                        // error={attrRowError}
                                      />

                                      <Button
                                        type="button"
                                        variant="textBtn"
                                        className="text-red-500"
                                        onClick={() =>
                                          attrHelpers.remove(attrIndex)
                                        }
                                        icon={<X />}
                                      />
                                    </div>

                                    {attrRowError && (
                                      <p className="text-xs text-red-500">
                                        {attrRowError}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}

                              <Button
                                type="button"
                                variant={"textBtn"}
                                className="text-blue-500 text-sm"
                                onClick={() =>
                                  attrHelpers.push({ key: "", value: "" })
                                }
                              >
                                + Add Attribute
                              </Button>
                            </>
                          )}
                        </FieldArray>
                      </div>
                    ))}
                  </>
                )}
              </FieldArray>
            </div>
            {formik.values.saleType === 1 && (
              <>
                <div className="p-4 border border-gray-300 rounded-lg">
                  <h1 className="text-xl pb-4 font-semibold text-textBlack">
                    Guarantor Details
                  </h1>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-4 border-t border-gray-300 py-3">
                    <FormInput
                      required
                      className="h-fit"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Guarantor Name"
                      placeholder="Enter Guarantor Name"
                      value={formik.values.guarantorName}
                      onChange={(e) =>
                        formik.setFieldValue("guarantorName", e?.target?.value)
                      }
                      error={
                        formik.errors.guarantorName &&
                        formik.touched.guarantorName &&
                        formik.errors.guarantorName
                      }
                    />
                    <FormInput
                      required
                      className="h-fit"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Guarantor CNIC"
                      placeholder="XXXXX-XXXXXXX-X"
                      maxLength={15}
                      value={formik.values.guarantorCNIC}
                      onChange={(e) =>
                        formik.setFieldValue(
                          "guarantorCNIC",
                          formatCNIC(e?.target?.value),
                        )
                      }
                      error={
                        formik.errors.guarantorCNIC &&
                        formik.touched.guarantorCNIC &&
                        formik.errors.guarantorCNIC
                      }
                    />
                    <FormInput
                      required
                      className="h-fit"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Guarantor Relation"
                      placeholder="Enter Guarantor Relation"
                      value={formik.values.guarantorRelation}
                      onChange={(e) =>
                        formik.setFieldValue(
                          "guarantorRelation",
                          e?.target?.value,
                        )
                      }
                      error={
                        formik.errors.guarantorRelation &&
                        formik.touched.guarantorRelation &&
                        formik.errors.guarantorRelation
                      }
                    />
                    <FormInput
                      required
                      className="h-fit "
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Guarantor Phone"
                      type="number"
                      placeholder="Enter Guarantor Phone"
                      value={formik.values.guarantorPhone}
                      onWheel={preventScrollChange}
                      onChange={(e) =>
                        formik.setFieldValue("guarantorPhone", e?.target?.value)
                      }
                      error={
                        formik.errors.guarantorPhone &&
                        formik.touched.guarantorPhone &&
                        formik.errors.guarantorPhone
                      }
                    />
                    <FormTextArea
                      required
                      className="col-span-2"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Guarantor Address"
                      placeholder="Enter guarantor address"
                      value={formik.values.guarantorAddress}
                      onChange={(e) =>
                        formik.setFieldValue("guarantorAddress", e.target.value)
                      }
                      error={
                        formik.errors.guarantorAddress &&
                        formik.touched.guarantorAddress &&
                        formik.errors.guarantorAddress
                      }
                    />
                  </div>
                </div>
                <div className="p-4 border border-gray-300 rounded-lg">
                  <h1 className="text-xl pb-4 font-semibold text-textBlack">
                    Installment Details
                  </h1>
                  <div className="grid grid-cols-3 gap-y-4 gap-x-4 border-t border-gray-300 py-3">
                    <FormInput
                      required
                      className="h-fit col-span-1"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Advance Amount"
                      placeholder="Enter advance amount"
                      value={formik.values.installmentAdvancePaid}
                      type="number"
                      onWheel={preventScrollChange}
                      onChange={(e) => {
                        formik.setFieldValue(
                          "installmentAdvancePaid",
                          e?.target?.value,
                        );
                        // Recalculate and sync installmentAmount when advance changes
                        const newAdvance = Number(e?.target?.value || 0);
                        const count = Number(
                          formik.values.installmentCount || 0,
                        );
                        if (count > 0) {
                          const newPer = (totalAmount - newAdvance) / count;
                          formik.setFieldValue(
                            "installmentAmount",
                            parseFloat(newPer.toFixed(2)),
                          );
                        }
                      }}
                      error={
                        formik.errors.installmentAdvancePaid &&
                        formik.touched.installmentAdvancePaid &&
                        formik.errors.installmentAdvancePaid
                      }
                    />
                    <FormInput
                      required
                      className="h-fit col-span-1"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Total Installments"
                      placeholder="Enter No of installments"
                      type="number"
                      value={formik.values.installmentCount}
                      onWheel={preventScrollChange}
                      onChange={(e) => {
                        formik.setFieldValue(
                          "installmentCount",
                          e?.target?.value,
                        );
                        // Recalculate and sync installmentAmount when count changes
                        const newCount = Number(e?.target?.value || 0);
                        const advance = Number(
                          formik.values.installmentAdvancePaid || 0,
                        );
                        if (newCount > 0) {
                          const newPer = (totalAmount - advance) / newCount;
                          formik.setFieldValue(
                            "installmentAmount",
                            parseFloat(newPer.toFixed(2)),
                          );
                        } else {
                          formik.setFieldValue("installmentAmount", null);
                        }
                      }}
                      error={
                        formik.errors.installmentCount &&
                        formik.touched.installmentCount &&
                        formik.errors.installmentCount
                      }
                    />
                    <FormInput
                      required
                      className="h-fit col-span-1"
                      innerClassName="px-3 py-2 !border-gray-300"
                      label="Installment Amount"
                      placeholder="Enter installment amount"
                      type="number"
                      value={formik.values.installmentAmount ?? ""}
                      onWheel={preventScrollChange}
                      onChange={(e) =>
                        formik.setFieldValue(
                          "installmentAmount",
                          e?.target?.value,
                        )
                      }
                      error={
                        formik.errors.installmentAmount &&
                        formik.touched.installmentAmount &&
                        formik.errors.installmentAmount
                      }
                    />
                  </div>
                  {/* Hint row showing the calculated expected value */}
                  {installmentCount > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      Calculated amount: Rs{" "}
                      {perInstallment % 1 === 0
                        ? perInstallment.toLocaleString()
                        : perInstallment.toFixed(2)}{" "}
                      per installment
                    </p>
                  )}
                </div>
              </>
            )}
            <div className=" flex items-center space-x-4 pr-4">
              <Button
                type="button"
                variant={"cancelBtn"}
                className="border-2 border-neutral-200 p-5 w-1/2 rounded-md"
                disabled={isLoading}
                onClick={() => formik.resetForm()}
              >
                Cancel
              </Button>
              <Button
                disabled={totalAmount <= 0 || isLoading}
                className="w-1/2 p-5 rounded-md"
                type="button"
                onClick={() => setCheckTotaldiv(true)}
              >
                Check Total
              </Button>
            </div>
          </div>
          <div className="relative flex-1 h-[90vh]">
            <div
              className={cn(
                "absolute inset-0 p-5 bg-white rounded-lg border border-gray-200 shadow-lg overflow-y-auto transition-all duration-300",
                checkTotaldiv
                  ? "opacity-0 translate-x-4 pointer-events-none"
                  : "opacity-100 translate-x-0",
              )}
            >
              {areProductsFetching || areProductsLoading ? (
                <div className="flex w-full items-center justify-center">
                  <Loader />
                </div>
              ) : (
                <>
                  {formik.values.saleType === null ? (
                    <div className="flex items-center justify-center h-[85vh]">
                      <h1 className="font-normal text-2xl text-center text-gray-500/70">
                        Select sale type to add products to the cart
                      </h1>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-xl font-semibold text-textBlack">
                        Products
                      </h1>
                      <FormInput
                        className="w-full mb-4"
                        innerClassName="w-full px-3 py-2 text-md !border-gray-300  focus-within:shadow-xs transition-all duration-200"
                        inputClass="placeholder:text-[#A6AAAF] "
                        label="Search Product"
                        placeholder="Product Name"
                        value={productLocalSearch}
                        onChange={(e) =>
                          handleProductSearchChange(e.target.value)
                        }
                        onKeyDown={(e: any) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleProductSearch(e);
                          }
                          if (
                            e.key === "Backspace" &&
                            productLocalSearch.length === 1
                          ) {
                            handleProductSearch(e);
                          }
                        }}
                        post={
                          <div className="flex">
                            <Search
                              className="h-5 w-5 mr-2 text-md cursor-pointer text-[#A6AAAF]"
                              onClick={(e) => handleProductSearch(e)}
                            />
                            {productLocalSearch && (
                              <X
                                className="h-5 w-5 mr-2 text-md cursor-pointer text-[#A6AAAF]"
                                onClick={() => {
                                  setProductLocalSearch("");
                                  setProductSearch("");
                                }}
                              />
                            )}
                          </div>
                        }
                      />
                      {GetProducts?.Count <= 0 ? (
                        <div className="flex items-center justify-center h-[60vh]">
                          <h1 className="font-normal text-2xl text-center text-gray-500/70">
                            No Products found
                          </h1>
                        </div>
                      ) : (
                        <>
                          {GetProducts?.Data?.filter(
                            (item: any) => item.AvailableQuantity > 0,
                          )?.map((item: any, index: number) => (
                            <div
                              key={index}
                              className="p-4 border space-y-1 border-gray-300 rounded-lg my-3"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-start flex-col">
                                  <h1 className="font-semibold">
                                    {item.ProductName}
                                  </h1>
                                  <h1 className="font-semibold text-xs">
                                    Brand: {item.BrandName ?? "--"}
                                  </h1>
                                  <h1 className="font-semibold text-xs">
                                    Model: {item.SKU ?? "--"}
                                  </h1>
                                </div>
                                <Button
                                  disabled={
                                    formik.values.saleType === 1 &&
                                    formik.values.items.length > 0
                                  }
                                  className="p-1"
                                  icon={<Plus />}
                                  type="button"
                                  onClick={() => {
                                    formik.setFieldValue("items", [
                                      ...formik.values.items,
                                      {
                                        productId: item.ProductID,
                                        productName: item.ProductName,
                                        sellingPrice: item.SellingPrice,
                                        attributes: [],
                                      },
                                    ]);
                                  }}
                                />
                              </div>
                              <div className="flex text-xs space-x-2">
                                <h2>Quantity: {item.AvailableQuantity}</h2>
                                <h2>Selling: Rs {item.SellingPrice}</h2>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
            <div
              className={cn(
                "absolute inset-0 p-5 bg-white rounded-lg border border-gray-200 shadow-lg overflow-y-auto transition-all duration-300",
                checkTotaldiv
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-4 pointer-events-none",
              )}
            >
              <h1 className="text-xl font-semibold mb-4">Order Summary</h1>

              <div className="text-sm text-gray-600 space-y-1">
                {formik.values.items.map((item, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{item.productName}</span>
                    <span>Rs {Number(item.sellingPrice).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {formik.values.saleType === 1 && (
                <div className="mt-3 text-sm">
                  <div className="flex justify-between">
                    <span>Advance</span>
                    <span>
                      Rs{" "}
                      {Number(
                        formik.values.installmentAdvancePaid || 0,
                      ).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between font-semibold">
                    <span>Remaining</span>
                    <span>
                      Rs{" "}
                      {(
                        totalAmount -
                        Number(formik.values.installmentAdvancePaid || 0)
                      ).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>No of Installments</span>
                    <span>{installmentCount}</span>
                  </div>

                  <div className="flex justify-between font-semibold text-blue-600">
                    <span>Per Installment Amount</span>
                    <span>Rs {Math.ceil(perInstallment).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <div className="mt-4 flex justify-between items-center border-t pt-3">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-xl font-bold text-green-600">
                  Rs {totalAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  className="mt-4 w-1/2 p-3 break-all truncate rounded-md border-2 border-neutral-200"
                  type="button"
                  variant={"cancelBtn"}
                  onClick={() => setCheckTotaldiv(false)}
                  disabled={isLoading}
                >
                  Add products
                </Button>
                <Button
                  className="mt-4 w-1/2 p-3 rounded-md"
                  type="submit"
                  loading={isLoading}
                  disabled={isLoading}
                >
                  Create Sale
                </Button>
              </div>
            </div>
          </div>
        </Form>
      </FormikProvider>
      <NotificationModal
        open={apiResponse.open}
        setOpen={() => {
          setApiResponse({ message: "", open: false, type: null, saleId: "" });
          formik.resetForm();
          setCheckTotaldiv(false);
        }}
        title={apiResponse.type ?? ""}
        subtitle={apiResponse.message}
        dialogClassName={
          apiResponse.type === "ERROR" ? "border-red-500" : "border-green-500"
        }
        icon={
          apiResponse.type === "ERROR" ? (
            <TriangleAlert className="text-red-500" />
          ) : (
            <LaptopMinimalCheck className="text-green-500" />
          )
        }
        type={apiResponse.type}
        externalDownloadDocument={
          <Invoice
            invDate={new Date().toLocaleDateString("en-GB")}
            invoiceNumber={`INV-${formik.values.saleType === 1 ? "INS" : "FC"}-${apiResponse.saleId}`}
            logo={Logo}
            title={`${formik.values.customerName.toUpperCase()} INVOICE`}
            createdBy={userName}
            customer={{
              name: formik.values.customerName,
              phone: formik.values.customerPhone,
              cnic: formik.values.customerCNIC, // already masked, fine for display
              address: formik.values.customerAddress,
            }}
            items={formik.values.items}
            remaining={(
              totalAmount - Number(formik.values.installmentAdvancePaid || 0)
            ).toLocaleString()}
            totalAmount={totalAmount}
            guarantor={
              formik.values.guarantorName
                ? {
                    name: formik.values.guarantorName,
                    phone: formik.values.guarantorPhone,
                    cnic: formik.values.guarantorCNIC,
                    address: formik.values.guarantorAddress,
                    relation: formik.values.guarantorRelation,
                  }
                : undefined
            }
            installment={
              formik.values.installmentAdvancePaid
                ? {
                    advancePaid: Number(formik.values.installmentAdvancePaid),
                    installmentCount: Number(formik.values.installmentCount),
                    installmentAmount: Number(formik.values.installmentAmount),
                  }
                : undefined
            }
          />
        }
        externalDownloadFileName={`${formik.values.customerName.toUpperCase()} INVOICE`}
      />
    </>
  );
};

export default CreateSale;
