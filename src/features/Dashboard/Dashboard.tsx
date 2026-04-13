import React from "react";
// import { ListingHeader } from "@/components";
// import { ShoppingBag } from "lucide-react";
// import { useParamNavigation } from "@/helper";

const Dashboard: React.FC = () => {
  // const navigate = useParamNavigation();
  // const handleHeaderActionButtonClick = (e: string) => {
  //   if (e.toLowerCase() === "sale") {
  //     navigate("/create-sale");
  //   }
  // };
  return (
    // <ListingHeader
    //   heading="Dashboard"
    //   handleHeaderActionButtonClick={handleHeaderActionButtonClick}
    //   headerActionButtons={[
    //     {
    //       action: "sale",
    //       buttonText: "Create Sale",
    //       type: "button",
    //       className: "px-3 py-2 font-medium",
    //       preIcon: <ShoppingBag />,
    //     },
    //   ]}
    // />
    <div className="w-full h-[90vh] flex items-center justify-center text-4xl font-semibold text-textBlack">
      COMING SOON
    </div>
    // <PDFViewer width={"100%"} height={"900px"}>
    //   <Invoice
    //     invDate={"2026-01-29T00:49:28.320378"}
    //     invoiceNumber="INV-INS-001"
    //     logo={Logo}
    //     title="Sale"
    //     createdBy="Anas ur Rehman"
    //     customer={{
    //       name: "Customer 1",
    //       phone: "03000000000",
    //       cnic: "1000000000000",
    //       address: "E-20,P.N.S.C Flats,Bufferzone,Sector 15 A/3,Karachi",
    //     }}
    //     items={[
    //       {
    //         productId: 1,
    //         productName: "Product 2",
    //         sellingPrice: "10000",
    //         attributes: {
    //           IMEI: "1234567890123",
    //           Color: "Red",
    //           Memory: "256GB",
    //         },
    //       },
    //       {
    //         productId: 1,
    //         productName: "Washing Machine",
    //         sellingPrice: "200",
    //         attributes: {
    //           Size: "12 Litre",
    //           Specification: "Automatic",
    //           Warranty: "10 Minute",
    //         },
    //       },
    //     ]}
    //     // installment={{
    //     //   advancePaid: "100",
    //     //   installmentCount: "10",
    //     //   installmentAmount: "900",
    //     // }}
    //     // guarantor={{
    //     //   name: "Anas",
    //     //   cnic: "4123123123446",
    //     //   phone: "03110291811",
    //     //   relation: "brother",
    //     //   address: "E-20,P.N.S.C Flats,Bufferzone,Sector 15 A/3,Karachi",
    //     // }}
    //     totalAmount={51.48}
    //     remaining="40"
    //   />
    // </PDFViewer>
  );
};

export default Dashboard;
